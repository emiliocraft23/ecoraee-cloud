import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Dict, List, Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field as PydanticField
from sqlalchemy.orm import aliased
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

# Ciclo de trazabilidad EcoRAEE Cloud (por nombre de estado normalizado en Estado_Dispositivo)
TRANSICIONES_PERMITIDAS: Dict[str, List[str]] = {
    "Registrado": ["Recolectado", "En Evaluacion", "En Evaluación", "Evaluado", "Descartado"],
    "Recolectado": ["En Evaluacion", "En Evaluación", "Evaluado"],
    "En Evaluacion": [
        "Evaluado",
        "Reacondicionamiento",
        "Reacondicionado",
        "Reciclaje",
        "Reciclado",
        "Disposicion",
        "Disposición",
        "Descartado",
    ],
    "En Evaluación": [
        "Evaluado",
        "Reacondicionamiento",
        "Reacondicionado",
        "Reciclaje",
        "Reciclado",
        "Disposicion",
        "Disposición",
        "Descartado",
    ],
    "Evaluado": [
        "Reacondicionamiento",
        "Reacondicionado",
        "Reciclaje",
        "Reciclado",
        "Disposicion",
        "Disposición",
        "Descartado",
    ],
    "Reacondicionamiento": ["Asignado", "Reacondicionado", "Cerrado"],
    "Reacondicionado": ["Asignado", "Cerrado"],
    "Asignado": ["Cerrado"],
    "Reciclaje": ["Valorizado", "Reciclado", "Cerrado"],
    "Reciclado": ["Valorizado", "Cerrado"],
    "Valorizado": ["Cerrado"],
    "Disposicion": ["Cerrado"],
    "Disposición": ["Cerrado"],
    "Descartado": ["Disposicion", "Disposición", "Cerrado"],
    "Cerrado": [],
}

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
    num_serie: str = Field(max_length=100)
    peso_kg: float
    id_estado: int = Field(default=1, foreign_key="Estado_Dispositivo.id_estado")
    id_categoria: int
    id_marca: int


class HistorialMovimiento(SQLModel, table=True):
    __tablename__ = "Historial_Movimiento"

    id_movimiento: Optional[int] = Field(default=None, primary_key=True)
    id_lote: int = Field(index=True)
    secuencia_dispositivo: int = Field(index=True)
    id_estado_anterior: Optional[int] = Field(
        default=None, foreign_key="Estado_Dispositivo.id_estado"
    )
    id_estado_nuevo: int = Field(foreign_key="Estado_Dispositivo.id_estado")
    ubicacion_origen: Optional[str] = Field(default=None, max_length=150)
    ubicacion_destino: Optional[str] = Field(default=None, max_length=150)
    responsable: str = Field(max_length=120)
    observaciones: Optional[str] = Field(default=None, max_length=500)
    fecha_movimiento: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


class MovimientoResponse(BaseModel):
    id_movimiento: int
    id_lote: int
    secuencia_dispositivo: int
    id_estado_anterior: Optional[int]
    estado_anterior: Optional[str]
    id_estado_nuevo: int
    estado_nuevo: str
    ubicacion_origen: Optional[str]
    ubicacion_destino: Optional[str]
    responsable: str
    observaciones: Optional[str]
    fecha_movimiento: datetime


class MovimientoCreate(BaseModel):
    id_lote: int = PydanticField(ge=1)
    secuencia_dispositivo: int = PydanticField(ge=1)
    id_estado_nuevo: Optional[int] = PydanticField(default=None, ge=1)
    estado_nuevo: Optional[str] = PydanticField(default=None, max_length=50)
    ubicacion_origen: Optional[str] = PydanticField(default=None, max_length=150)
    ubicacion_destino: Optional[str] = PydanticField(default=None, max_length=150)
    responsable: str = PydanticField(min_length=1, max_length=120)
    observaciones: Optional[str] = PydanticField(default=None, max_length=500)


class CierreTrazabilidadRequest(BaseModel):
    ubicacion_destino: str = PydanticField(min_length=1, max_length=150)
    responsable: str = PydanticField(min_length=1, max_length=120)
    observaciones: Optional[str] = PydanticField(default=None, max_length=500)


def resolver_estado(
    session: Session,
    id_estado: Optional[int] = None,
    nombre_estado: Optional[str] = None,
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
    raise HTTPException(
        status_code=400,
        detail="Debe indicar id_estado_nuevo o estado_nuevo.",
    )


def serializar_movimiento(
    mov: HistorialMovimiento,
    est_ant: Optional[EstadoDispositivo],
    est_nvo: Optional[EstadoDispositivo],
) -> MovimientoResponse:
    return MovimientoResponse(
        id_movimiento=mov.id_movimiento,
        id_lote=mov.id_lote,
        secuencia_dispositivo=mov.secuencia_dispositivo,
        id_estado_anterior=mov.id_estado_anterior,
        estado_anterior=est_ant.nombre_estado if est_ant else None,
        id_estado_nuevo=mov.id_estado_nuevo,
        estado_nuevo=est_nvo.nombre_estado if est_nvo else f"Estado #{mov.id_estado_nuevo}",
        ubicacion_origen=mov.ubicacion_origen,
        ubicacion_destino=mov.ubicacion_destino,
        responsable=mov.responsable,
        observaciones=mov.observaciones,
        fecha_movimiento=mov.fecha_movimiento,
    )


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if AUTO_CREATE_TABLES and engine is not None:
        SQLModel.metadata.create_all(engine)
    yield


app = FastAPI(
    title="EcoRAEE Cloud - ms-trazabilidad",
    description="Microservicio de trazabilidad y Historial_Movimiento normalizado sobre EcoRAEEDB.",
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
        "service": "ms-trazabilidad",
        "database": "EcoRAEEDB",
        "status": "ok",
        "database_configured": bool(DATABASE_URL),
        "s3_bucket_configured": bool(S3_BUCKET),
        "aws_region": AWS_REGION,
    }


@app.get("/trazabilidad/estados")
def listar_estados_y_transiciones(session: Session = Depends(get_session)):
    """Devuelve los estados de Estado_Dispositivo y las transiciones permitidas."""
    estados = session.exec(
        select(EstadoDispositivo).order_by(EstadoDispositivo.id_estado)
    ).all()
    return {
        "estados": estados,
        "transiciones": TRANSICIONES_PERMITIDAS,
    }


@app.get("/trazabilidad/", response_model=List[MovimientoResponse])
def listar_movimientos(
    id_lote: Optional[int] = Query(default=None, ge=1),
    id_estado_nuevo: Optional[int] = Query(default=None, ge=1),
    limit: int = Query(default=100, ge=1, le=500),
    session: Session = Depends(get_session),
):
    """Lista los movimientos recientes de Historial_Movimiento con nombres de estado."""
    estado_ant = aliased(EstadoDispositivo)
    estado_nvo = aliased(EstadoDispositivo)

    statement = (
        select(HistorialMovimiento, estado_ant, estado_nvo)
        .join(
            estado_ant,
            HistorialMovimiento.id_estado_anterior == estado_ant.id_estado,
            isouter=True,
        )
        .join(
            estado_nvo,
            HistorialMovimiento.id_estado_nuevo == estado_nvo.id_estado,
            isouter=True,
        )
    )
    if id_lote is not None:
        statement = statement.where(HistorialMovimiento.id_lote == id_lote)
    if id_estado_nuevo is not None:
        statement = statement.where(
            HistorialMovimiento.id_estado_nuevo == id_estado_nuevo
        )

    statement = statement.order_by(
        HistorialMovimiento.fecha_movimiento.desc()
    ).limit(limit)
    rows = session.exec(statement).all()
    return [serializar_movimiento(m, ea, en) for m, ea, en in rows]


@app.get(
    "/trazabilidad/{id_lote}/{secuencia_dispositivo}",
    response_model=List[MovimientoResponse],
)
def obtener_historial_dispositivo(
    id_lote: int,
    secuencia_dispositivo: int,
    session: Session = Depends(get_session),
):
    """Obtiene la linea de tiempo ordenada de Historial_Movimiento para un dispositivo."""
    estado_ant = aliased(EstadoDispositivo)
    estado_nvo = aliased(EstadoDispositivo)

    statement = (
        select(HistorialMovimiento, estado_ant, estado_nvo)
        .join(
            estado_ant,
            HistorialMovimiento.id_estado_anterior == estado_ant.id_estado,
            isouter=True,
        )
        .join(
            estado_nvo,
            HistorialMovimiento.id_estado_nuevo == estado_nvo.id_estado,
            isouter=True,
        )
        .where(
            HistorialMovimiento.id_lote == id_lote,
            HistorialMovimiento.secuencia_dispositivo == secuencia_dispositivo,
        )
        .order_by(HistorialMovimiento.fecha_movimiento.asc())
    )
    rows = session.exec(statement).all()
    return [serializar_movimiento(m, ea, en) for m, ea, en in rows]


@app.post(
    "/trazabilidad/movimientos",
    response_model=MovimientoResponse,
    status_code=201,
)
@app.post(
    "/trazabilidad/eventos",
    response_model=MovimientoResponse,
    status_code=201,
    include_in_schema=False,
)
def registrar_movimiento(
    payload: MovimientoCreate,
    session: Session = Depends(get_session),
):
    """Registra una transicion en Historial_Movimiento y actualiza Dispositivo.id_estado atomicamente."""
    dispositivo = session.get(
        Dispositivo, (payload.id_lote, payload.secuencia_dispositivo)
    )
    if not dispositivo:
        raise HTTPException(
            status_code=404,
            detail=(
                f"Dispositivo L-{payload.id_lote} | S-{payload.secuencia_dispositivo} "
                "no encontrado."
            ),
        )

    estado_anterior = session.get(EstadoDispositivo, dispositivo.id_estado)
    estado_nuevo = resolver_estado(
        session,
        id_estado=payload.id_estado_nuevo,
        nombre_estado=payload.estado_nuevo,
    )

    if estado_anterior and estado_anterior.id_estado != estado_nuevo.id_estado:
        permitidos = TRANSICIONES_PERMITIDAS.get(estado_anterior.nombre_estado)
        if permitidos is not None and estado_nuevo.nombre_estado not in permitidos:
            raise HTTPException(
                status_code=409,
                detail=(
                    f"Transicion no permitida de '{estado_anterior.nombre_estado}' "
                    f"a '{estado_nuevo.nombre_estado}'. Permitidos: {permitidos}"
                ),
            )

    movimiento = HistorialMovimiento(
        id_lote=payload.id_lote,
        secuencia_dispositivo=payload.secuencia_dispositivo,
        id_estado_anterior=dispositivo.id_estado,
        id_estado_nuevo=estado_nuevo.id_estado,
        ubicacion_origen=payload.ubicacion_origen,
        ubicacion_destino=payload.ubicacion_destino,
        responsable=payload.responsable.strip(),
        observaciones=payload.observaciones,
    )

    dispositivo.id_estado = estado_nuevo.id_estado
    session.add(dispositivo)
    session.add(movimiento)
    session.commit()
    session.refresh(movimiento)
    return serializar_movimiento(movimiento, estado_anterior, estado_nuevo)


@app.post(
    "/trazabilidad/{id_lote}/{secuencia_dispositivo}/cerrar",
    response_model=MovimientoResponse,
    status_code=201,
)
def cerrar_trazabilidad(
    id_lote: int,
    secuencia_dispositivo: int,
    payload: CierreTrazabilidadRequest,
    session: Session = Depends(get_session),
):
    """Cierra el ciclo de trazabilidad exigiendo destino final y responsable (RN-08)."""
    dispositivo = session.get(Dispositivo, (id_lote, secuencia_dispositivo))
    if not dispositivo:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado.")

    estado_anterior = session.get(EstadoDispositivo, dispositivo.id_estado)
    estado_cerrado = resolver_estado(session, nombre_estado="Cerrado")

    if estado_anterior and estado_anterior.id_estado == estado_cerrado.id_estado:
        raise HTTPException(
            status_code=409,
            detail="La trazabilidad del dispositivo ya se encuentra cerrada.",
        )

    movimiento = HistorialMovimiento(
        id_lote=id_lote,
        secuencia_dispositivo=secuencia_dispositivo,
        id_estado_anterior=dispositivo.id_estado,
        id_estado_nuevo=estado_cerrado.id_estado,
        ubicacion_destino=payload.ubicacion_destino.strip(),
        responsable=payload.responsable.strip(),
        observaciones=payload.observaciones,
    )

    dispositivo.id_estado = estado_cerrado.id_estado
    session.add(dispositivo)
    session.add(movimiento)
    session.commit()
    session.refresh(movimiento)
    return serializar_movimiento(movimiento, estado_anterior, estado_cerrado)
