import os
import re
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import List, Optional

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field as PydanticField
from sqlmodel import Field, Session, SQLModel, create_engine, select

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "")
S3_BUCKET = os.getenv("S3_BUCKET", "")
AWS_REGION = os.getenv("AWS_REGION", os.getenv("AWS_DEFAULT_REGION", "us-east-1"))
S3_PREFIX = os.getenv("S3_PREFIX", "evidencias").strip("/")
PRESIGNED_URL_EXPIRES = int(os.getenv("PRESIGNED_URL_EXPIRES", "3600"))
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

s3_config = Config(
    retries={"total_max_attempts": 3, "mode": "adaptive"},
    connect_timeout=5,
    read_timeout=15,
    max_pool_connections=50,
)
s3_client = boto3.client("s3", region_name=AWS_REGION, config=s3_config)


def get_session():
    if engine is None:
        raise HTTPException(
            status_code=503,
            detail="Variable de entorno DATABASE_URL no configurada.",
        )
    with Session(engine) as session:
        yield session


def require_s3_bucket() -> str:
    if not S3_BUCKET:
        raise HTTPException(
            status_code=503,
            detail="Variable de entorno S3_BUCKET no configurada.",
        )
    return S3_BUCKET


def sanitize_filename(filename: str) -> str:
    base_name = os.path.basename(filename or "archivo")
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", base_name)
    return cleaned[:180] or "archivo"


def build_s3_key(id_lote: int, secuencia_dispositivo: int, filename: str) -> str:
    safe_name = sanitize_filename(filename)
    unique_id = uuid.uuid4().hex
    return f"{S3_PREFIX}/lote-{id_lote}/seq-{secuencia_dispositivo}/{unique_id}_{safe_name}"


class EstadoDispositivo(SQLModel, table=True):
    __tablename__ = "Estado_Dispositivo"

    id_estado: Optional[int] = Field(default=None, primary_key=True)
    nombre_estado: str = Field(max_length=50, unique=True)


class Dispositivo(SQLModel, table=True):
    __tablename__ = "Dispositivo"

    id_lote: int = Field(primary_key=True)
    secuencia_dispositivo: int = Field(primary_key=True)
    num_serie: str = Field(max_length=100)
    peso_kg: float
    id_estado: int = Field(default=1, foreign_key="Estado_Dispositivo.id_estado")
    id_categoria: int
    id_marca: int


class Evidencia(SQLModel, table=True):
    __tablename__ = "Evidencia"

    id_evidencia: Optional[int] = Field(default=None, primary_key=True)
    id_lote: int = Field(index=True)
    secuencia_dispositivo: int = Field(index=True)
    tipo_evidencia: str = Field(default="fotografica", max_length=50)
    nombre_archivo: str = Field(max_length=255)
    content_type: str = Field(default="application/octet-stream", max_length=120)
    tamano_bytes: Optional[int] = Field(default=None)
    s3_bucket: str = Field(max_length=120)
    s3_key: str = Field(max_length=500)
    subido_por: str = Field(default="sistema", max_length=120)
    fecha_subida: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


class EvidenciaResponse(BaseModel):
    id_evidencia: int
    id_lote: int
    secuencia_dispositivo: int
    tipo_evidencia: str
    nombre_archivo: str
    content_type: str
    tamano_bytes: Optional[int]
    s3_bucket: str
    s3_key: str
    subido_por: str
    fecha_subida: datetime
    download_url: Optional[str] = None


class PresignedUploadRequest(BaseModel):
    id_lote: int = PydanticField(ge=1)
    secuencia_dispositivo: int = PydanticField(ge=1)
    nombre_archivo: str = PydanticField(min_length=1, max_length=255)
    content_type: str = PydanticField(default="image/jpeg", max_length=120)
    tipo_evidencia: str = PydanticField(default="fotografica", max_length=50)
    subido_por: str = PydanticField(default="sistema", max_length=120)


def generate_download_url(bucket: str, key: str) -> str:
    return s3_client.generate_presigned_url(
        "get_object",
        Params={"Bucket": bucket, "Key": key},
        ExpiresIn=PRESIGNED_URL_EXPIRES,
    )


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if AUTO_CREATE_TABLES and engine is not None:
        SQLModel.metadata.create_all(engine)
    yield


app = FastAPI(
    title="EcoRAEE Cloud - ms-evidencias",
    description="Microservicio para carga, consulta y gestion de evidencias tecnicas en S3 sobre EcoRAEEDB.",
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


@app.exception_handler(ClientError)
async def aws_client_error_handler(_request: Request, exc: ClientError):
    error_info = exc.response.get("Error", {})
    code = error_info.get("Code", "AWSClientError")
    message = error_info.get("Message", "Error al comunicarse con Amazon S3.")
    status = 404 if code in {"NoSuchKey", "NoSuchBucket", "404"} else 502
    return JSONResponse(
        status_code=status,
        content={"detail": f"Error S3 ({code}): {message}"},
    )


@app.get("/health")
def health_check():
    return {
        "service": "ms-evidencias",
        "database": "EcoRAEEDB",
        "status": "ok",
        "database_configured": bool(DATABASE_URL),
        "s3_bucket_configured": bool(S3_BUCKET),
        "s3_bucket": S3_BUCKET or None,
        "aws_region": AWS_REGION,
    }


@app.post("/evidencias/upload", response_model=EvidenciaResponse, status_code=201)
def subir_evidencia(
    id_lote: int = Form(..., ge=1),
    secuencia_dispositivo: int = Form(..., ge=1),
    tipo_evidencia: str = Form("fotografica"),
    subido_por: str = Form("sistema"),
    archivo: UploadFile = File(...),
    session: Session = Depends(get_session),
):
    """Sube un archivo de evidencia a S3 y guarda sus metadatos en EcoRAEEDB."""
    bucket = require_s3_bucket()
    content_type = archivo.content_type or "application/octet-stream"
    s3_key = build_s3_key(id_lote, secuencia_dispositivo, archivo.filename or "archivo")

    archivo.file.seek(0, os.SEEK_END)
    tamano_bytes = archivo.file.tell()
    archivo.file.seek(0)

    s3_client.upload_fileobj(
        archivo.file,
        bucket,
        s3_key,
        ExtraArgs={
            "ContentType": content_type,
            "Metadata": {
                "id_lote": str(id_lote),
                "secuencia_dispositivo": str(secuencia_dispositivo),
                "tipo_evidencia": tipo_evidencia,
            },
        },
    )

    evidencia = Evidencia(
        id_lote=id_lote,
        secuencia_dispositivo=secuencia_dispositivo,
        tipo_evidencia=tipo_evidencia,
        nombre_archivo=sanitize_filename(archivo.filename or "archivo"),
        content_type=content_type,
        tamano_bytes=tamano_bytes,
        s3_bucket=bucket,
        s3_key=s3_key,
        subido_por=subido_por.strip(),
    )
    session.add(evidencia)
    session.commit()
    session.refresh(evidencia)

    return EvidenciaResponse(
        **evidencia.model_dump(),
        download_url=generate_download_url(evidencia.s3_bucket, evidencia.s3_key),
    )


@app.post("/evidencias/presigned-upload", status_code=201)
def generar_url_subida_prefirmada(
    payload: PresignedUploadRequest,
    session: Session = Depends(get_session),
):
    """Genera una URL prefirmada PUT para subir evidencia directo a S3 y registra el metadato."""
    bucket = require_s3_bucket()
    s3_key = build_s3_key(
        payload.id_lote, payload.secuencia_dispositivo, payload.nombre_archivo
    )

    upload_url = s3_client.generate_presigned_url(
        "put_object",
        Params={
            "Bucket": bucket,
            "Key": s3_key,
            "ContentType": payload.content_type,
        },
        ExpiresIn=PRESIGNED_URL_EXPIRES,
    )

    evidencia = Evidencia(
        id_lote=payload.id_lote,
        secuencia_dispositivo=payload.secuencia_dispositivo,
        tipo_evidencia=payload.tipo_evidencia,
        nombre_archivo=sanitize_filename(payload.nombre_archivo),
        content_type=payload.content_type,
        s3_bucket=bucket,
        s3_key=s3_key,
        subido_por=payload.subido_por.strip(),
    )
    session.add(evidencia)
    session.commit()
    session.refresh(evidencia)

    return {
        "id_evidencia": evidencia.id_evidencia,
        "s3_bucket": bucket,
        "s3_key": s3_key,
        "upload_url": upload_url,
        "expires_in": PRESIGNED_URL_EXPIRES,
    }


@app.get(
    "/evidencias/{id_lote}/{secuencia_dispositivo}",
    response_model=List[EvidenciaResponse],
)
def listar_evidencias_dispositivo(
    id_lote: int,
    secuencia_dispositivo: int,
    session: Session = Depends(get_session),
):
    """Lista las evidencias registradas de un dispositivo junto con URLs prefirmadas de descarga."""
    statement = (
        select(Evidencia)
        .where(
            Evidencia.id_lote == id_lote,
            Evidencia.secuencia_dispositivo == secuencia_dispositivo,
        )
        .order_by(Evidencia.fecha_subida.desc())
    )
    evidencias = session.exec(statement).all()
    return [
        EvidenciaResponse(
            **ev.model_dump(),
            download_url=generate_download_url(ev.s3_bucket, ev.s3_key),
        )
        for ev in evidencias
    ]


@app.get("/evidencias/{id_evidencia}/url")
def obtener_url_descarga(
    id_evidencia: int,
    session: Session = Depends(get_session),
):
    """Genera una URL prefirmada temporal para descargar una evidencia desde S3."""
    evidencia = session.get(Evidencia, id_evidencia)
    if not evidencia:
        raise HTTPException(status_code=404, detail="Evidencia no encontrada")

    return {
        "id_evidencia": evidencia.id_evidencia,
        "s3_bucket": evidencia.s3_bucket,
        "s3_key": evidencia.s3_key,
        "download_url": generate_download_url(evidencia.s3_bucket, evidencia.s3_key),
        "expires_in": PRESIGNED_URL_EXPIRES,
    }


@app.delete("/evidencias/{id_evidencia}")
def eliminar_evidencia(
    id_evidencia: int,
    session: Session = Depends(get_session),
):
    """Elimina el objeto en S3 y su registro de metadatos en la base de datos."""
    evidencia = session.get(Evidencia, id_evidencia)
    if not evidencia:
        raise HTTPException(status_code=404, detail="Evidencia no encontrada")

    s3_client.delete_object(Bucket=evidencia.s3_bucket, Key=evidencia.s3_key)
    session.delete(evidencia)
    session.commit()
    return {"mensaje": "Evidencia eliminada correctamente"}
