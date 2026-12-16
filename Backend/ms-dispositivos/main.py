import os
from contextlib import asynccontextmanager
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field as PydanticField
from sqlalchemy import func
from sqlmodel import Field, Session, SQLModel, create_engine, select

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "")
S3_BUCKET = os.getenv("S3_BUCKET", "")
AWS_REGION = os.getenv("AWS_REGION", os.getenv("AWS_DEFAULT_REGION", "us-east-1"))
AUTO_CREATE_TABLES = os.getenv("AUTO_CREATE_TABLES", "false").lower() == "true"
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "*").split(",")
    if origin.strip()
]

engine = (
    create_engine(
        DATABASE_URL,
        echo=os.getenv("SQL_ECHO", "false").lower() == "true",
        pool_pre_ping=True,
    )
    if DATABASE_URL
    else None
)


def get_session():
    if engine is None:
        raise HTTPException(
            status_code=503,
            detail="Variable de entorno DATABASE_URL no configurada.",
        )
    with Session(engine) as session:
        yield session


class EstadoDispositivo(SQLModel, table=True):
    __tablename__ = "Estado_Dispositivo"

    id_estado: Optional[int] = Field(default=None, primary_key=True)
    nombre_estado: str = Field(max_length=50, unique=True)
    es_final: bool = Field(default=False)


class Dispositivo(SQLModel, table=True):
    __tablename__ = "Dispositivo"

    id_lote: int = Field(primary_key=True)
    secuencia_dispositivo: int = Field(primary_key=True)
    num_serie: str = Field(index=True, max_length=100)
    peso_kg: float
    id_estado: int = Field(default=1, foreign_key="Estado_Dispositivo.id_estado")
    id_categoria: int
    id_marca: int


class DispositivoResponse(BaseModel):
    id_lote: int
    secuencia_dispositivo: int
    num_serie: str
    peso_kg: float
    id_estado: int
    nombre_estado: str
    condicion_actual: str
    id_categoria: int
    id_marca: int


class DispositivoCreate(BaseModel):
    id_lote: int = PydanticField(default=1, ge=1)
    secuencia_dispositivo: Optional[int] = PydanticField(default=None, ge=1)
    num_serie: str = PydanticField(min_length=1, max_length=100)
    peso_kg: float = PydanticField(gt=0)
    id_estado: Optional[int] = PydanticField(default=None, ge=1)
    condicion_actual: Optional[str] = PydanticField(default=None, max_length=50)
    id_categoria: int = PydanticField(ge=1)
    id_marca: int = PydanticField(default=1, ge=1)


class EstadoUpdate(BaseModel):
    id_estado: Optional[int] = PydanticField(default=None, ge=1)
    nombre_estado: Optional[str] = PydanticField(default=None, max_length=50)


def resolver_id_estado(
    session: Session,
    id_estado: Optional[int],
    nombre_estado: Optional[str],
    default_id: int = 1,
) -> EstadoDispositivo:
    if id_estado is not None:
        estado = session.get(EstadoDispositivo, id_estado)
        if not estado:
            raise HTTPException(
                status_code=400,
                detail=f"El id_estado={id_estado} no existe en Estado_Dispositivo.",
            )
        return estado

    if nombre_estado:
        estado = session.exec(
            select(EstadoDispositivo).where(
                EstadoDispositivo.nombre_estado == nombre_estado.strip()
            )
        ).first()
        if not estado:
            raise HTTPException(
                status_code=400,
                detail=f"El estado '{nombre_estado}' no existe en Estado_Dispositivo.",
            )
        return estado

    estado = session.get(EstadoDispositivo, default_id)
    if not estado:
        raise HTTPException(
            status_code=400,
            detail=f"Estado inicial por defecto (id_estado={default_id}) no encontrado en Estado_Dispositivo.",
        )
    return estado


def serializar_dispositivo(
    dispositivo: Dispositivo, estado: Optional[EstadoDispositivo]
) -> DispositivoResponse:
    nombre = estado.nombre_estado if estado else f"Estado #{dispositivo.id_estado}"
    return DispositivoResponse(
        id_lote=dispositivo.id_lote,
        secuencia_dispositivo=dispositivo.secuencia_dispositivo,
        num_serie=dispositivo.num_serie,
        peso_kg=dispositivo.peso_kg,
        id_estado=dispositivo.id_estado,
        nombre_estado=nombre,
        condicion_actual=nombre,
        id_categoria=dispositivo.id_categoria,
        id_marca=dispositivo.id_marca,
    )


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if AUTO_CREATE_TABLES and engine is not None:
        SQLModel.metadata.create_all(engine)
    yield


app = FastAPI(
    title="EcoRAEE Cloud - ms-dispositivos",
    description="Microservicio para el registro, consulta y gestion de dispositivos RAEE sobre EcoRAEEDB normalizada.",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=CORS_ORIGINS != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {
        "service": "ms-dispositivos",
        "database": "EcoRAEEDB",
        "status": "ok",
        "database_configured": bool(DATABASE_URL),
        "s3_bucket_configured": bool(S3_BUCKET),
        "aws_region": AWS_REGION,
    }


@app.get("/estados/", response_model=List[EstadoDispositivo])
def listar_estados(session: Session = Depends(get_session)):
    """Devuelve el catalogo normalizado Estado_Dispositivo."""
    return session.exec(
        select(EstadoDispositivo).order_by(EstadoDispositivo.id_estado)
    ).all()


@app.get("/dispositivos/", response_model=List[DispositivoResponse])
def obtener_dispositivos(
    id_lote: Optional[int] = Query(default=None, ge=1),
    id_estado: Optional[int] = Query(default=None, ge=1),
    condicion_actual: Optional[str] = Query(default=None),
    session: Session = Depends(get_session),
):
    """Obtiene los dispositivos con su estado normalizado via JOIN con Estado_Dispositivo."""
    statement = select(Dispositivo, EstadoDispositivo).join(
        EstadoDispositivo,
        Dispositivo.id_estado == EstadoDispositivo.id_estado,
        isouter=True,
    )
    if id_lote is not None:
        statement = statement.where(Dispositivo.id_lote == id_lote)
    if id_estado is not None:
        statement = statement.where(Dispositivo.id_estado == id_estado)
    if condicion_actual is not None:
        statement = statement.where(EstadoDispositivo.nombre_estado == condicion_actual)

    statement = statement.order_by(
        Dispositivo.id_lote, Dispositivo.secuencia_dispositivo
    )
    rows = session.exec(statement).all()
    return [serializar_dispositivo(disp, est) for disp, est in rows]


@app.get(
    "/dispositivos/{id_lote}/{secuencia_dispositivo}",
    response_model=DispositivoResponse,
)
def obtener_un_dispositivo(
    id_lote: int,
    secuencia_dispositivo: int,
    session: Session = Depends(get_session),
):
    """Busca un dispositivo especifico por su PK compuesta con su estado normalizado."""
    statement = (
        select(Dispositivo, EstadoDispositivo)
        .join(
            EstadoDispositivo,
            Dispositivo.id_estado == EstadoDispositivo.id_estado,
            isouter=True,
        )
        .where(
            Dispositivo.id_lote == id_lote,
            Dispositivo.secuencia_dispositivo == secuencia_dispositivo,
        )
    )
    row = session.exec(statement).first()
    if not row:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")
    disp, est = row
    return serializar_dispositivo(disp, est)


@app.post("/dispositivos/", response_model=DispositivoResponse, status_code=201)
def crear_dispositivo(
    payload: DispositivoCreate,
    session: Session = Depends(get_session),
):
    """Registra un nuevo dispositivo validando id_estado contra Estado_Dispositivo."""
    estado = resolver_id_estado(
        session,
        id_estado=payload.id_estado,
        nombre_estado=payload.condicion_actual,
        default_id=1,
    )

    secuencia = payload.secuencia_dispositivo
    if secuencia is None:
        max_sec = session.exec(
            select(func.max(Dispositivo.secuencia_dispositivo)).where(
                Dispositivo.id_lote == payload.id_lote
            )
        ).one()
        secuencia = (max_sec or 0) + 1

    existente = session.get(Dispositivo, (payload.id_lote, secuencia))
    if existente:
        raise HTTPException(
            status_code=409,
            detail=f"Ya existe un dispositivo en el lote {payload.id_lote} con secuencia {secuencia}",
        )

    dispositivo = Dispositivo(
        id_lote=payload.id_lote,
        secuencia_dispositivo=secuencia,
        num_serie=payload.num_serie.strip(),
        peso_kg=payload.peso_kg,
        id_estado=estado.id_estado,
        id_categoria=payload.id_categoria,
        id_marca=payload.id_marca,
    )
    session.add(dispositivo)
    session.commit()
    session.refresh(dispositivo)
    return serializar_dispositivo(dispositivo, estado)


@app.patch(
    "/dispositivos/{id_lote}/{secuencia_dispositivo}/estado",
    response_model=DispositivoResponse,
)
def actualizar_estado_dispositivo(
    id_lote: int,
    secuencia_dispositivo: int,
    payload: EstadoUpdate,
    session: Session = Depends(get_session),
):
    """Actualiza el id_estado de un dispositivo validando la FK a Estado_Dispositivo."""
    dispositivo = session.get(Dispositivo, (id_lote, secuencia_dispositivo))
    if not dispositivo:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    if payload.id_estado is None and not payload.nombre_estado:
        raise HTTPException(
            status_code=400,
            detail="Debe especificar id_estado o nombre_estado.",
        )

    estado = resolver_id_estado(
        session,
        id_estado=payload.id_estado,
        nombre_estado=payload.nombre_estado,
    )
    dispositivo.id_estado = estado.id_estado
    session.add(dispositivo)
    session.commit()
    session.refresh(dispositivo)
    return serializar_dispositivo(dispositivo, estado)


@app.delete("/dispositivos/{id_lote}/{secuencia_dispositivo}")
def eliminar_dispositivo(
    id_lote: int,
    secuencia_dispositivo: int,
    session: Session = Depends(get_session),
):
    """Elimina un dispositivo de la base de datos."""
    dispositivo = session.get(Dispositivo, (id_lote, secuencia_dispositivo))
    if not dispositivo:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    session.delete(dispositivo)
    session.commit()
    return {"mensaje": "Dispositivo eliminado correctamente"}
