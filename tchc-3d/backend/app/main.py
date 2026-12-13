"""The Complete Health Care (TCHC), lead-capture API.

FastAPI + SQLAlchemy + PostgreSQL (psycopg). Stores appointment requests,
contact enquiries and call-back requests from the Next.js frontend, and
serves the 23-service catalogue.

Validation (422 on failure, FastAPI default):
  - name:        minimum 2 characters
  - phone:       Indian mobile, optional +91 / 0 prefix, then 10 digits (6-9 start)
  - message:     minimum 10 characters when provided (required for contacts)
"""

import asyncio
import os
import re
from datetime import datetime

import websockets
from fastapi import FastAPI, HTTPException, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import Column, DateTime, Integer, String, Text, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from .services_data import SERVICES

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://postgres:postgres@localhost:5432/completecare",
)

DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY", "").strip()
DEEPGRAM_AGENT_WS_URL = os.getenv(
    "DEEPGRAM_AGENT_WS_URL",
    "wss://agent.deepgram.com/v1/agent/converse",
)

_connect_args = (
    {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
)
engine = create_engine(DATABASE_URL, connect_args=_connect_args)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


# ---------------------------------------------------------------------------
# Database models
# ---------------------------------------------------------------------------
class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    phone = Column(String(30), nullable=False)
    email = Column(String(120))
    service = Column(String(120))
    preferred_date = Column(String(20))
    preferred_time = Column(String(40))
    message = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


class Contact(Base):
    __tablename__ = "contacts"

    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    phone = Column(String(30))
    email = Column(String(120))
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class CallbackRequest(Base):
    __tablename__ = "callback_requests"

    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    phone = Column(String(30), nullable=False)
    service = Column(String(120))
    preferred_time = Column(String(40))
    created_at = Column(DateTime, default=datetime.utcnow)


Base.metadata.create_all(bind=engine)


# ---------------------------------------------------------------------------
# Validation helpers
# ---------------------------------------------------------------------------
PHONE_RE = re.compile(r"^(\+91[\s-]?|0)?[6-9]\d{9}$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def _check_phone(value: str) -> str:
    value = value.strip()
    if not PHONE_RE.match(value):
        raise ValueError("Enter a valid Indian mobile number")
    return value


def _check_optional_message(value: str | None) -> str | None:
    if value is None:
        return None
    value = value.strip()
    if value == "":
        return None
    if len(value) < 10:
        raise ValueError("Message must be at least 10 characters")
    return value


# ---------------------------------------------------------------------------
# Request schemas
# ---------------------------------------------------------------------------
class AppointmentIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str
    email: str | None = None
    service: str | None = None
    preferred_date: str | None = None
    preferred_time: str | None = None
    message: str | None = None

    @field_validator("name", mode="after")
    @classmethod
    def _name(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Name must be at least 2 characters")
        return v

    @field_validator("phone", mode="after")
    @classmethod
    def _phone(cls, v: str) -> str:
        return _check_phone(v)

    @field_validator("preferred_date", mode="after")
    @classmethod
    def _date(cls, v: str | None) -> str | None:
        if v in (None, ""):
            return None
        if not DATE_RE.match(v):
            raise ValueError("Preferred date must be YYYY-MM-DD")
        return v

    @field_validator("message", mode="after")
    @classmethod
    def _message(cls, v: str | None) -> str | None:
        return _check_optional_message(v)


class ContactIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str
    email: str | None = None
    message: str = Field(min_length=10, max_length=2000)

    @field_validator("name", mode="after")
    @classmethod
    def _name(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Name must be at least 2 characters")
        return v

    @field_validator("phone", mode="after")
    @classmethod
    def _phone(cls, v: str) -> str:
        return _check_phone(v)

    @field_validator("message", mode="after")
    @classmethod
    def _message(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 10:
            raise ValueError("Message must be at least 10 characters")
        return v


class CallbackIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str
    service: str | None = None
    preferred_time: str | None = None

    @field_validator("name", mode="after")
    @classmethod
    def _name(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Name must be at least 2 characters")
        return v

    @field_validator("phone", mode="after")
    @classmethod
    def _phone(cls, v: str) -> str:
        return _check_phone(v)


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(title="Complete Care API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3100", "http://127.0.0.1:3000", "http://127.0.0.1:3100", "https://www.tchc.in"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _success(row_id: int, message: str) -> dict:
    return {"success": True, "id": row_id, "message": message}


@app.get("/health")
@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/appointments")
def create_appointment(data: AppointmentIn):
    with SessionLocal() as db:
        row = Appointment(**data.model_dump())
        db.add(row)
        db.commit()
        db.refresh(row)
        return _success(row.id, "Request received. Our care team will call you shortly.")


@app.get("/api/appointments")
def list_appointments():
    with SessionLocal() as db:
        rows = db.query(Appointment).order_by(Appointment.id.desc()).all()
        return [
            {
                "id": r.id,
                "name": r.name,
                "phone": r.phone,
                "email": r.email,
                "service": r.service,
                "preferred_date": r.preferred_date,
                "preferred_time": r.preferred_time,
                "message": r.message,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]


@app.post("/api/contacts")
def create_contact(data: ContactIn):
    with SessionLocal() as db:
        row = Contact(**data.model_dump())
        db.add(row)
        db.commit()
        db.refresh(row)
        return _success(row.id, "Thank you. We will call you back shortly.")


@app.post("/api/callback-request")
def create_callback(data: CallbackIn):
    with SessionLocal() as db:
        row = CallbackRequest(**data.model_dump())
        db.add(row)
        db.commit()
        db.refresh(row)
        return _success(row.id, "Thank you, we will call you back shortly.")


@app.get("/api/services")
def list_services():
    return SERVICES


@app.get("/api/services/{slug}")
def get_service(slug: str):
    for service in SERVICES:
        if service["slug"] == slug:
            return service
    raise HTTPException(status_code=404, detail="Service not found")


@app.websocket("/api/voice/agent")
async def voice_agent_proxy(websocket: WebSocket):
    await websocket.accept()
    if not DEEPGRAM_API_KEY:
        await websocket.send_json(
            {
                "type": "Error",
                "description": "Voice agent is not configured yet. Add DEEPGRAM_API_KEY to the server environment.",
            }
        )
        await websocket.close(code=1011)
        return

    try:
        upstream = await websockets.connect(
            DEEPGRAM_AGENT_WS_URL,
            additional_headers={"Authorization": f"Token {DEEPGRAM_API_KEY}"},
        )
    except Exception:
        try:
            await websocket.send_json(
                {
                    "type": "Error",
                    "description": "Could not connect to the voice service. Please try again, or call us.",
                }
            )
            await websocket.close(code=1011)
        except Exception:
            pass
        return

    async def browser_to_upstream():
        while True:
            message = await websocket.receive()
            if message["type"] == "websocket.disconnect":
                return
            data = message.get("bytes")
            if data is not None:
                await upstream.send(data)
            else:
                await upstream.send(message.get("text", ""))

    async def upstream_to_browser():
        async for message in upstream:
            if isinstance(message, bytes):
                await websocket.send_bytes(message)
            else:
                await websocket.send_text(message)

    tasks = [
        asyncio.create_task(browser_to_upstream()),
        asyncio.create_task(upstream_to_browser()),
    ]
    try:
        await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
    except Exception:
        pass
    finally:
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
        try:
            await upstream.close()
        except Exception:
            pass
        try:
            await websocket.close()
        except Exception:
            pass
