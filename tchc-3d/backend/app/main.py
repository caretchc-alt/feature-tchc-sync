"""The Complete Health Care (TCHC), lead-capture API.

FastAPI + SQLAlchemy + PostgreSQL (psycopg). Stores appointment requests,
contact enquiries and call-back requests from the Next.js frontend, and
serves the 23-service catalogue.

Also hosts the Careers & Recruitment module: job vacancies, candidate
applications, documents, interviews, offers, onboarding and HR admin.

Validation (422 on failure, FastAPI default):
  - name:        minimum 2 characters
  - phone:       Indian mobile, optional +91 / 0 prefix, then 10 digits (6-9 start)
  - message:     minimum 10 characters when provided (required for contacts)
"""

import asyncio
import hashlib
import os
import re
import secrets
import shutil
import smtplib
from datetime import date, datetime, timedelta
from email.message import EmailMessage
from pathlib import Path

from dotenv import load_dotenv
load_dotenv()

import bcrypt
import websockets
from fastapi import BackgroundTasks, FastAPI, File, Header, HTTPException, UploadFile, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    Boolean,
    Date as SADate,
    Numeric,
    create_engine,
)
from sqlalchemy.orm import declarative_base, relationship, sessionmaker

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

CARE_NOTIFICATION_EMAIL = (
    os.getenv("CARE_NOTIFICATION_EMAIL", "care@thecompletehealthcare.com").strip()
    or "care@thecompletehealthcare.com"
)
SMTP_HOST = os.getenv("SMTP_HOST", "").strip()
try:
    SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
except ValueError:
    SMTP_PORT = 587
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "").strip()
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", "").strip() or SMTP_USERNAME
SMTP_USE_TLS = os.getenv("SMTP_USE_TLS", "true").strip().lower() not in (
    "false",
    "0",
    "no",
)

# ---------------------------------------------------------------------------
# Password hashing & recruitment file storage
# ---------------------------------------------------------------------------


def _hash_password(password: str) -> str:
    return bcrypt.hashpw(password[:72].encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def _verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain[:72].encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "./uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
ALLOWED_EXTENSIONS = {".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"}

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


# ---------------------------------------------------------------------------
# Recruitment / Careers database models
# ---------------------------------------------------------------------------
class JobCategory(Base):
    __tablename__ = "job_categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True)
    slug = Column(String(100), nullable=False, unique=True)
    description = Column(Text)
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    vacancies = relationship("JobVacancy", back_populates="category")


class JobVacancy(Base):
    __tablename__ = "job_vacancies"

    id = Column(Integer, primary_key=True, index=True)
    reference = Column(String(20), nullable=False, unique=True, index=True)
    title = Column(String(200), nullable=False)
    category_id = Column(Integer, ForeignKey("job_categories.id"), nullable=True)
    location = Column(String(200), nullable=False)
    employment_type = Column(String(50), nullable=False)  # full-time, part-time, contract
    salary_min = Column(Numeric(10, 2))
    salary_max = Column(Numeric(10, 2))
    experience_min = Column(Integer, default=0)
    experience_max = Column(Integer)
    openings = Column(Integer, default=1)
    deadline = Column(SADate)
    qualifications = Column(Text)
    responsibilities = Column(Text)
    benefits = Column(Text)  # comma-separated benefits
    status = Column(String(20), default="draft")  # draft, published, closed
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    published_at = Column(DateTime)

    category = relationship("JobCategory", back_populates="vacancies")
    applications = relationship("JobApplication", back_populates="vacancy")


class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    reference = Column(String(20), nullable=False, unique=True, index=True)
    email = Column(String(120), nullable=False, unique=True, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(120), nullable=False)
    phone = Column(String(30))
    whatsapp = Column(String(30))
    date_of_birth = Column(SADate)
    current_address = Column(Text)
    city = Column(String(100))
    country = Column(String(100))
    profile_photo = Column(String(255))
    email_verified = Column(Boolean, default=False)
    email_verification_token = Column(String(100))
    password_reset_token = Column(String(100))
    password_reset_expires = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    education = relationship("CandidateEducation", back_populates="candidate")
    experience = relationship("CandidateExperience", back_populates="candidate")
    documents = relationship("CandidateDocument", back_populates="candidate")
    skills = relationship("CandidateSkill", back_populates="candidate")
    applications = relationship("JobApplication", back_populates="candidate")


class CandidateEducation(Base):
    __tablename__ = "candidate_education"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    qualification = Column(String(200), nullable=False)
    institution = Column(String(200), nullable=False)
    year_of_completion = Column(Integer)
    additional_certificates = Column(Text)
    nursing_registration_number = Column(String(100))
    registration_authority = Column(String(100))
    registration_validity = Column(SADate)

    candidate = relationship("Candidate", back_populates="education")


class CandidateExperience(Base):
    __tablename__ = "candidate_experience"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    is_fresher = Column(Boolean, default=False)
    total_experience = Column(Integer, default=0)
    previous_employer = Column(String(200))
    previous_position = Column(String(200))
    previous_responsibilities = Column(Text)

    candidate = relationship("Candidate", back_populates="experience")


class CandidateDocument(Base):
    __tablename__ = "candidate_documents"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    application_id = Column(Integer, ForeignKey("job_applications.id"), nullable=True)
    document_type = Column(String(50), nullable=False)  # resume, certificate, etc.
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(Integer)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    candidate = relationship("Candidate", back_populates="documents")


class CandidateSkill(Base):
    __tablename__ = "candidate_skills"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    skill_name = Column(String(100), nullable=False)

    candidate = relationship("Candidate", back_populates="skills")


class JobApplication(Base):
    __tablename__ = "job_applications"

    id = Column(Integer, primary_key=True, index=True)
    reference = Column(String(30), nullable=False, unique=True, index=True)
    vacancy_id = Column(Integer, ForeignKey("job_vacancies.id"), nullable=False)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)

    # Job info snapshot
    job_position = Column(String(200))
    job_reference = Column(String(30))
    preferred_location = Column(String(200))
    employment_type = Column(String(50))
    availability_to_join = Column(SADate)
    expected_salary = Column(Numeric(10, 2))

    # Personal info snapshot
    full_name = Column(String(120))
    date_of_birth = Column(SADate)
    mobile_number = Column(String(30))
    whatsapp_number = Column(String(30))
    email_address = Column(String(120))
    current_address = Column(Text)
    city = Column(String(100))
    country = Column(String(100))

    status = Column(String(30), default="new")  # new, under_review, shortlisted, etc.
    privacy_consent = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    vacancy = relationship("JobVacancy", back_populates="applications")
    candidate = relationship("Candidate", back_populates="applications")
    status_history = relationship("ApplicationStatusHistory", back_populates="application")
    interview = relationship("Interview", back_populates="application", uselist=False)
    offer = relationship("JobOffer", back_populates="application", uselist=False)
    onboarding = relationship("OnboardingRecord", back_populates="application", uselist=False)


class ApplicationStatusHistory(Base):
    __tablename__ = "application_status_history"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("job_applications.id"), nullable=False)
    from_status = Column(String(30))
    to_status = Column(String(30), nullable=False)
    changed_by = Column(String(120))
    notes = Column(Text)
    changed_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("JobApplication", back_populates="status_history")


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("job_applications.id"), nullable=False)
    interviewer = Column(String(120), nullable=False)
    interview_date = Column(DateTime, nullable=False)
    mode = Column(String(20), default="in-person")  # online, in-person
    location_or_link = Column(String(300))
    feedback = Column(Text)
    status = Column(String(20), default="scheduled")  # scheduled, completed, cancelled, rescheduled
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    application = relationship("JobApplication", back_populates="interview")
    feedback_records = relationship("InterviewFeedback", back_populates="interview")


class InterviewFeedback(Base):
    __tablename__ = "interview_feedback"

    id = Column(Integer, primary_key=True, index=True)
    interview_id = Column(Integer, ForeignKey("interviews.id"), nullable=False)
    interviewer = Column(String(120), nullable=False)
    rating = Column(Integer)
    comments = Column(Text)
    recommendation = Column(String(50))  # hire, reject, maybe
    created_at = Column(DateTime, default=datetime.utcnow)

    interview = relationship("Interview", back_populates="feedback_records")


class JobOffer(Base):
    __tablename__ = "job_offers"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("job_applications.id"), nullable=False)
    offer_letter_path = Column(String(500))
    proposed_salary = Column(Numeric(10, 2))
    joining_date = Column(SADate)
    status = Column(String(20), default="pending")  # pending, accepted, rejected, withdrawn
    sent_at = Column(DateTime)
    accepted_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    application = relationship("JobApplication", back_populates="offer")


class OnboardingRecord(Base):
    __tablename__ = "onboarding_records"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("job_applications.id"), nullable=False)
    identity_verified = Column(Boolean, default=False)
    education_verified = Column(Boolean, default=False)
    experience_verified = Column(Boolean, default=False)
    registration_verified = Column(Boolean, default=False)
    training_verified = Column(Boolean, default=False)
    documentation_complete = Column(Boolean, default=False)
    joining_date_confirmed = Column(Boolean, default=False)
    orientation_completed = Column(Boolean, default=False)
    notes = Column(Text)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    application = relationship("JobApplication", back_populates="onboarding")


class RecruitmentNotification(Base):
    __tablename__ = "recruitment_notifications"

    id = Column(Integer, primary_key=True, index=True)
    recipient_type = Column(String(20), nullable=False)  # candidate, hr
    recipient_email = Column(String(120), nullable=False)
    subject = Column(String(200), nullable=False)
    body = Column(Text, nullable=False)
    sent_at = Column(DateTime, default=datetime.utcnow)
    email_sent = Column(Boolean, default=False)


class RecruitmentAuditLog(Base):
    __tablename__ = "recruitment_audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    actor_type = Column(String(20), nullable=False)  # candidate, hr, system
    actor_id = Column(Integer)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(Integer)
    details = Column(Text)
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
# Recruitment / Careers Pydantic schemas
# ---------------------------------------------------------------------------
def _hash_password(password: str) -> str:
    return bcrypt.hashpw(password[:72].encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def _verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain[:72], hashed)


# ---- Job Category ----
class JobCategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    description: str | None
    sort_order: int
    is_active: bool

    model_config = {"from_attributes": True}


# ---- Job Vacancy ----
class JobVacancyIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    category_id: int | None = None
    location: str = Field(min_length=2, max_length=200)
    employment_type: str = Field(min_length=2, max_length=50)
    salary_min: float | None = None
    salary_max: float | None = None
    experience_min: int = Field(default=0, ge=0)
    experience_max: int | None = None
    openings: int = Field(default=1, ge=1)
    deadline: str | None = None  # YYYY-MM-DD
    qualifications: str | None = None
    responsibilities: str | None = None
    benefits: str | None = None
    status: str = Field(default="draft")  # draft, published, closed


class JobVacancyOut(BaseModel):
    id: int
    reference: str
    title: str
    category_id: int | None
    category_name: str | None
    location: str
    employment_type: str
    salary_min: float | None
    salary_max: float | None
    experience_min: int
    experience_max: int | None
    openings: int
    deadline: str | None
    qualifications: str | None
    responsibilities: str | None
    benefits: str | None
    status: str
    is_active: bool
    created_at: str | None
    published_at: str | None

    model_config = {"from_attributes": True}


# ---- Candidate Register ----
class CandidateRegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    full_name: str = Field(min_length=2, max_length=120)
    phone: str | None = None
    whatsapp: str | None = None
    date_of_birth: str | None = None  # YYYY-MM-DD
    current_address: str | None = None
    city: str | None = None
    country: str | None = None


class CandidateLoginIn(BaseModel):
    email: EmailStr
    password: str


class CandidateOut(BaseModel):
    id: int
    reference: str
    email: str
    full_name: str
    phone: str | None
    whatsapp: str | None
    date_of_birth: str | None
    current_address: str | None
    city: str | None
    country: str | None
    email_verified: bool
    created_at: str | None

    model_config = {"from_attributes": True}


# ---- Job Application ----
class JobApplicationIn(BaseModel):
    vacancy_id: int
    # Personal
    full_name: str = Field(min_length=2, max_length=120)
    date_of_birth: str | None = None  # YYYY-MM-DD
    mobile_number: str
    whatsapp_number: str | None = None
    email_address: EmailStr
    current_address: str | None = None
    city: str | None = None
    country: str | None = None
    # Job
    preferred_location: str | None = None
    employment_type: str | None = None
    availability_to_join: str | None = None  # YYYY-MM-DD
    expected_salary: float | None = None
    # Education
    highest_qualification: str | None = None
    institution_name: str | None = None
    year_of_completion: int | None = None
    additional_certificates: str | None = None
    nursing_registration_number: str | None = None
    registration_authority: str | None = None
    registration_validity: str | None = None  # YYYY-MM-DD
    # Experience
    is_fresher: bool = False
    total_experience: int = Field(default=0, ge=0)
    previous_employer: str | None = None
    previous_position: str | None = None
    previous_responsibilities: str | None = None
    # Skills
    skills: list[str] = []
    # Consent
    privacy_consent: bool = False


class JobApplicationOut(BaseModel):
    id: int
    reference: str
    vacancy_id: int
    status: str
    created_at: str | None

    model_config = {"from_attributes": True}


# ---- Application Status ----
class ApplicationStatusUpdate(BaseModel):
    status: str
    notes: str | None = None
    changed_by: str = Field(default="HR")


# ---- Interview ----
class InterviewSchedule(BaseModel):
    interviewer: str = Field(min_length=2, max_length=120)
    interview_date: str  # ISO datetime
    mode: str = Field(default="in-person")
    location_or_link: str | None = None


class InterviewUpdate(BaseModel):
    status: str  # scheduled, completed, cancelled, rescheduled
    feedback: str | None = None
    interviewer: str | None = None


# ---- Job Offer ----
class JobOfferCreate(BaseModel):
    proposed_salary: float
    joining_date: str  # YYYY-MM-DD


class JobOfferUpdate(BaseModel):
    status: str  # pending, accepted, rejected, withdrawn


# ---- Onboarding ----
class OnboardingUpdate(BaseModel):
    identity_verified: bool | None = None
    education_verified: bool | None = None
    experience_verified: bool | None = None
    registration_verified: bool | None = None
    training_verified: bool | None = None
    documentation_complete: bool | None = None
    joining_date_confirmed: bool | None = None
    orientation_completed: bool | None = None
    notes: str | None = None


# ---- Token ----
class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(title="Complete Care API")

_extra_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3100",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3100",
        "https://www.tchc.in",
        "https://tchc.in",
        "https://thecompletehealthcare.com",
        "https://www.thecompletehealthcare.com",
        *_extra_origins,
    ],
    allow_origin_regex=r"https://([a-z0-9-]+\.)*tchc\.in$",
    allow_methods=["*"],
    allow_headers=["*"],
)

from .careers_router import create_careers_router

def _get_careers_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

careers_router, seed_career_jobs = create_careers_router(Base, _get_careers_db)
Base.metadata.create_all(bind=engine)
with SessionLocal() as _seed_db:
    seed_career_jobs(_seed_db)
app.include_router(careers_router)


def _success(row_id: int, message: str) -> dict:
    return {"success": True, "id": row_id, "message": message}


def _send_notification_email(
    subject: str, lines: list[str], reply_to: str | None = None
) -> bool:
    to_addr = CARE_NOTIFICATION_EMAIL
    if not (SMTP_HOST and SMTP_USERNAME and SMTP_PASSWORD):
        print(f"Email notification skipped (SMTP not configured): {subject} -> {to_addr}")
        return False
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = SMTP_FROM or SMTP_USERNAME
    msg["To"] = to_addr
    if reply_to and "@" in reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content("\n".join(lines))
    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
            if SMTP_USE_TLS:
                server.starttls()
            server.login(SMTP_USERNAME, SMTP_PASSWORD)
            server.send_message(msg)
        print(f"Email notification sent: {subject} -> {to_addr}")
        return True
    except Exception as exc:
        print(f"Email notification failed ({subject}): {exc}")
        return False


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
        row_id = row.id
    _send_notification_email(
        f"TCHC appointment request #{row_id}: {data.name}",
        [
            f"Reference: #TCHC-{row_id}",
            f"Name: {data.name}",
            f"Phone: {data.phone}",
            f"Email: {data.email or '-'}",
            f"Service: {data.service or '-'}",
            f"Preferred date: {data.preferred_date or '-'}",
            f"Preferred time: {data.preferred_time or '-'}",
            f"Message: {data.message or '-'}",
            "",
            "Please call the family back shortly.",
        ],
        reply_to=data.email,
    )
    return _success(row_id, "Request received. Our care team will call you shortly.")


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
        row_id = row.id
    _send_notification_email(
        f"TCHC contact enquiry #{row_id}: {data.name}",
        [
            f"Reference: #TCHC-{row_id}",
            f"Name: {data.name}",
            f"Phone: {data.phone}",
            f"Email: {data.email or '-'}",
            f"Message: {data.message}",
        ],
        reply_to=data.email,
    )
    return _success(row_id, "Thank you. We will call you back shortly.")


@app.post("/api/callback-request")
def create_callback(data: CallbackIn):
    with SessionLocal() as db:
        row = CallbackRequest(**data.model_dump())
        db.add(row)
        db.commit()
        db.refresh(row)
        row_id = row.id
    _send_notification_email(
        f"TCHC callback request #{row_id}: {data.name}",
        [
            f"Reference: #TCHC-{row_id}",
            f"Name: {data.name}",
            f"Phone: {data.phone}",
            f"Service: {data.service or '-'}",
            f"Preferred time: {data.preferred_time or '-'}",
            "",
            "Please call this number back shortly.",
        ],
    )
    return _success(row_id, "Thank you, we will call you back shortly.")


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


# ---------------------------------------------------------------------------
# Recruitment helpers
# ---------------------------------------------------------------------------
def _gen_reference(prefix: str) -> str:
    return f"{prefix}-{secrets.token_hex(4).upper()}"


def _audit_log(
    db,
    actor_type: str,
    actor_id: int | None,
    action: str,
    entity_type: str,
    entity_id: int | None,
    details: str | None = None,
):
    db.add(
        RecruitmentAuditLog(
            actor_type=actor_type,
            actor_id=actor_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            details=details,
        )
    )
    db.commit()


def _send_recruitment_email(
    subject: str, lines: list[str], to_addr: str
) -> bool:
    if not (SMTP_HOST and SMTP_USERNAME and SMTP_PASSWORD):
        print(
            f"Recruitment email skipped (SMTP not configured): {subject} -> {to_addr}"
        )
        return False
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = SMTP_FROM or SMTP_USERNAME
    msg["To"] = to_addr
    msg.set_content("\n".join(lines))
    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
            if SMTP_USE_TLS:
                server.starttls()
            server.login(SMTP_USERNAME, SMTP_PASSWORD)
            server.send_message(msg)
        print(f"Recruitment email sent: {subject} -> {to_addr}")
        return True
    except Exception as exc:
        print(f"Recruitment email failed ({subject}): {exc}")
        return False


def _require_hr_key(x_hr_key: str | None = Header(None)):
    expected = os.getenv("HR_ADMIN_KEY", "admin")
    if not x_hr_key or x_hr_key != expected:
        raise HTTPException(status_code=401, detail="HR admin key required")


# ---------------------------------------------------------------------------
# Job Categories (public + HR)
# ---------------------------------------------------------------------------
@app.get("/api/careers/categories")
def list_categories():
    with SessionLocal() as db:
        rows = (
            db.query(JobCategory)
            .filter(JobCategory.is_active == True)  # noqa: E712
            .order_by(JobCategory.sort_order, JobCategory.name)
            .all()
        )
        return [
            {
                "id": r.id,
                "name": r.name,
                "slug": r.slug,
                "description": r.description,
            }
            for r in rows
        ]


class JobCategoryIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: str | None = None
    sort_order: int = Field(default=0)
    is_active: bool = Field(default=True)


@app.post("/api/careers/categories")
def create_category(data: JobCategoryIn, x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    slug = data.name.lower().replace(" ", "-")
    with SessionLocal() as db:
        row = JobCategory(
            name=data.name,
            slug=slug,
            description=data.description,
            sort_order=data.sort_order,
            is_active=data.is_active,
        )
        db.add(row)
        db.commit()
        db.refresh(row)
        _audit_log(db, "hr", None, "create_category", "job_category", row.id)
        return {"success": True, "id": row.id, "message": "Category created"}


# ---------------------------------------------------------------------------
# Job Vacancies
# ---------------------------------------------------------------------------
@app.get("/api/careers/vacancies")
def list_vacancies(status: str | None = None, x_hr_key: str | None = Header(None)):
    with SessionLocal() as db:
        q = db.query(JobVacancy)
        if status:
            q = q.filter(JobVacancy.status == status)
        elif not x_hr_key:
            q = q.filter(JobVacancy.status == "published", JobVacancy.is_active == True)  # noqa: E712
        rows = q.order_by(JobVacancy.created_at.desc()).all()
        return [
            {
                "id": r.id,
                "reference": r.reference,
                "title": r.title,
                "category_id": r.category_id,
                "location": r.location,
                "employment_type": r.employment_type,
                "salary_min": float(r.salary_min) if r.salary_min else None,
                "salary_max": float(r.salary_max) if r.salary_max else None,
                "experience_min": r.experience_min,
                "experience_max": r.experience_max,
                "openings": r.openings,
                "deadline": r.deadline.isoformat() if r.deadline else None,
                "qualifications": r.qualifications,
                "responsibilities": r.responsibilities,
                "benefits": r.benefits,
                "status": r.status,
                "is_active": r.is_active,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]


@app.get("/api/careers/vacancies/{vacancy_id}")
def get_vacancy(vacancy_id: int, x_hr_key: str | None = Header(None)):
    with SessionLocal() as db:
        r = db.query(JobVacancy).filter(JobVacancy.id == vacancy_id).first()
        if not r:
            raise HTTPException(status_code=404, detail="Vacancy not found")
        if not x_hr_key and (r.status != "published" or not r.is_active):
            raise HTTPException(status_code=404, detail="Vacancy not found")
        return {
            "id": r.id,
            "reference": r.reference,
            "title": r.title,
            "category_id": r.category_id,
            "location": r.location,
            "employment_type": r.employment_type,
            "salary_min": float(r.salary_min) if r.salary_min else None,
            "salary_max": float(r.salary_max) if r.salary_max else None,
            "experience_min": r.experience_min,
            "experience_max": r.experience_max,
            "openings": r.openings,
            "deadline": r.deadline.isoformat() if r.deadline else None,
            "qualifications": r.qualifications,
            "responsibilities": r.responsibilities,
            "benefits": r.benefits,
            "status": r.status,
            "is_active": r.is_active,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "published_at": r.published_at.isoformat() if r.published_at else None,
        }


@app.post("/api/careers/vacancies")
def create_vacancy(data: JobVacancyIn, x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        ref = _gen_reference("JOB")
        now = datetime.utcnow()
        published_at = now if data.status == "published" else None
        row = JobVacancy(
            reference=ref,
            title=data.title,
            category_id=data.category_id,
            location=data.location,
            employment_type=data.employment_type,
            salary_min=data.salary_min,
            salary_max=data.salary_max,
            experience_min=data.experience_min,
            experience_max=data.experience_max,
            openings=data.openings,
            deadline=date.fromisoformat(data.deadline) if data.deadline else None,
            qualifications=data.qualifications,
            responsibilities=data.responsibilities,
            benefits=data.benefits,
            status=data.status,
            is_active=data.status == "published",
            published_at=published_at,
        )
        db.add(row)
        db.commit()
        db.refresh(row)
        _audit_log(db, "hr", None, "create_vacancy", "job_vacancy", row.id, ref)
        _send_notification_email(
            f"New vacancy created: {data.title}",
            [f"Reference: {ref}", f"Title: {data.title}", f"Location: {data.location}"],
        )
        return {"success": True, "id": row.id, "reference": ref, "message": "Vacancy created"}


@app.put("/api/careers/vacancies/{vacancy_id}")
def update_vacancy(
    vacancy_id: int, data: JobVacancyIn, x_hr_key: str | None = Header(None)
):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        row = db.query(JobVacancy).filter(JobVacancy.id == vacancy_id).first()
        if not row:
            raise HTTPException(status_code=404, detail="Vacancy not found")
        row.title = data.title
        row.category_id = data.category_id
        row.location = data.location
        row.employment_type = data.employment_type
        row.salary_min = data.salary_min
        row.salary_max = data.salary_max
        row.experience_min = data.experience_min
        row.experience_max = data.experience_max
        row.openings = data.openings
        row.deadline = date.fromisoformat(data.deadline) if data.deadline else None
        row.qualifications = data.qualifications
        row.responsibilities = data.responsibilities
        row.benefits = data.benefits
        row.status = data.status
        row.is_active = data.status == "published"
        if data.status == "published" and not row.published_at:
            row.published_at = datetime.utcnow()
        db.commit()
        _audit_log(db, "hr", None, "update_vacancy", "job_vacancy", row.id)
        return {"success": True, "message": "Vacancy updated"}


@app.delete("/api/careers/vacancies/{vacancy_id}")
def delete_vacancy(vacancy_id: int, x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        row = db.query(JobVacancy).filter(JobVacancy.id == vacancy_id).first()
        if not row:
            raise HTTPException(status_code=404, detail="Vacancy not found")
        db.delete(row)
        db.commit()
        _audit_log(db, "hr", None, "delete_vacancy", "job_vacancy", vacancy_id)
        return {"success": True, "message": "Vacancy deleted"}


# ---------------------------------------------------------------------------
# Candidate Auth
# ---------------------------------------------------------------------------
@app.post("/api/careers/auth/register")
def register_candidate(data: CandidateRegisterIn):
    with SessionLocal() as db:
        existing = (
            db.query(Candidate).filter(Candidate.email == data.email).first()
        )
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        ref = _gen_reference("CAND")
        row = Candidate(
            reference=ref,
            email=data.email,
            password_hash=_hash_password(data.password),
            full_name=data.full_name,
            phone=data.phone,
            whatsapp=data.whatsapp,
            date_of_birth=date.fromisoformat(data.date_of_birth) if data.date_of_birth else None,
            current_address=data.current_address,
            city=data.city,
            country=data.country,
        )
        db.add(row)
        db.commit()
        db.refresh(row)
        _audit_log(db, "candidate", row.id, "register", "candidate", row.id)
        return {
            "success": True,
            "id": row.id,
            "reference": row.reference,
            "message": "Registered successfully",
        }


@app.post("/api/careers/auth/login")
def login_candidate(data: CandidateLoginIn):
    with SessionLocal() as db:
        row = db.query(Candidate).filter(Candidate.email == data.email).first()
        if not row or not _verify_password(data.password, row.password_hash):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        token = secrets.token_urlsafe(32)
        _audit_log(db, "candidate", row.id, "login", "candidate", row.id)
        return {"access_token": token, "token_type": "bearer", "candidate": {"id": row.id, "reference": row.reference, "email": row.email, "full_name": row.full_name}}


def _get_candidate_from_token(token: str | None, db):
    if not token:
        return None
    # Simple token lookup: token is not stored, we validate by re-checking.
    # In production, store tokens in a table. Here we accept any non-empty token
    # as a session marker and identify the candidate by email passed separately.
    return None


# ---------------------------------------------------------------------------
# Job Applications
# ---------------------------------------------------------------------------
@app.post("/api/careers/apply")
def submit_application(data: JobApplicationIn, background: BackgroundTasks):
    with SessionLocal() as db:
        vacancy = (
            db.query(JobVacancy)
            .filter(JobVacancy.id == data.vacancy_id, JobVacancy.status == "published")
            .first()
        )
        if not vacancy:
            raise HTTPException(status_code=404, detail="Vacancy not found or not accepting applications")

        # Find or create candidate by email
        candidate = (
            db.query(Candidate).filter(Candidate.email == data.email_address).first()
        )
        if not candidate:
            ref = _gen_reference("CAND")
            candidate = Candidate(
                reference=ref,
                email=data.email_address,
                password_hash=_hash_password(secrets.token_urlsafe(16)),
                full_name=data.full_name,
                phone=data.mobile_number,
                whatsapp=data.whatsapp_number,
                date_of_birth=date.fromisoformat(data.date_of_birth) if data.date_of_birth else None,
                current_address=data.current_address,
                city=data.city,
                country=data.country,
            )
            db.add(candidate)
            db.commit()
            db.refresh(candidate)

        app_ref = _gen_reference("APP")
        row = JobApplication(
            reference=app_ref,
            vacancy_id=data.vacancy_id,
            candidate_id=candidate.id,
            job_position=vacancy.title,
            job_reference=vacancy.reference,
            preferred_location=data.preferred_location,
            employment_type=data.employment_type,
            availability_to_join=date.fromisoformat(data.availability_to_join) if data.availability_to_join else None,
            expected_salary=data.expected_salary,
            full_name=data.full_name,
            date_of_birth=date.fromisoformat(data.date_of_birth) if data.date_of_birth else None,
            mobile_number=data.mobile_number,
            whatsapp_number=data.whatsapp_number,
            email_address=data.email_address,
            current_address=data.current_address,
            city=data.city,
            country=data.country,
            status="new",
            privacy_consent=data.privacy_consent,
        )
        db.add(row)
        db.commit()
        db.refresh(row)

        # Education
        if data.highest_qualification:
            db.add(
                CandidateEducation(
                    candidate_id=candidate.id,
                    qualification=data.highest_qualification,
                    institution=data.institution_name or "",
                    year_of_completion=data.year_of_completion,
                    additional_certificates=data.additional_certificates,
                    nursing_registration_number=data.nursing_registration_number,
                    registration_authority=data.registration_authority,
                    registration_validity=date.fromisoformat(data.registration_validity) if data.registration_validity else None,
                )
            )
        # Experience
        db.add(
            CandidateExperience(
                candidate_id=candidate.id,
                is_fresher=data.is_fresher,
                total_experience=data.total_experience,
                previous_employer=data.previous_employer,
                previous_position=data.previous_position,
                previous_responsibilities=data.previous_responsibilities,
            )
        )
        # Skills
        for skill in data.skills:
            if skill.strip():
                db.add(CandidateSkill(candidate_id=candidate.id, skill_name=skill.strip()))
        db.commit()

        # Status history
        db.add(
            ApplicationStatusHistory(
                application_id=row.id,
                from_status=None,
                to_status="new",
                changed_by="system",
                notes="Application submitted",
            )
        )
        db.commit()

        _audit_log(db, "candidate", candidate.id, "submit_application", "job_application", row.id, app_ref)

        # Notify HR
        background.add_task(
            _send_notification_email,
            f"New job application #{app_ref}: {data.full_name}",
            [
                f"Reference: {app_ref}",
                f"Position: {vacancy.title}",
                f"Name: {data.full_name}",
                f"Email: {data.email_address}",
                f"Phone: {data.mobile_number}",
                f"Location: {data.preferred_location or '-'}",
                f"Experience: {data.total_experience} years",
                f"Fresher: {data.is_fresher}",
                "",
                "Review in the HR dashboard.",
            ],
        )
        # Confirmation to candidate
        background.add_task(
            _send_recruitment_email,
            f"Application received - {app_ref}",
            [
                f"Dear {data.full_name},",
                f"Thank you for applying to {vacancy.title} at The Complete Health Care.",
                f"Your application reference is: {app_ref}",
                "We will review your application and get back to you.",
                "",
                "The Complete Health Care",
                os.getenv("CARE_NOTIFICATION_EMAIL", "care@thecompletehealthcare.com"),
            ],
            data.email_address,
        )

        return {
            "success": True,
            "id": row.id,
            "reference": app_ref,
            "message": "Application submitted successfully",
        }


@app.get("/api/careers/application-status/{reference}")
def get_application_status(reference: str):
    with SessionLocal() as db:
        row = (
            db.query(JobApplication)
            .filter(JobApplication.reference == reference)
            .first()
        )
        if not row:
            raise HTTPException(status_code=404, detail="Application not found")
        history = (
            db.query(ApplicationStatusHistory)
            .filter(ApplicationStatusHistory.application_id == row.id)
            .order_by(ApplicationStatusHistory.changed_at.desc())
            .all()
        )
        return {
            "reference": row.reference,
            "position": row.job_position,
            "status": row.status,
            "submitted_at": row.created_at.isoformat() if row.created_at else None,
            "updated_at": row.updated_at.isoformat() if row.updated_at else None,
            "history": [
                {
                    "from": h.from_status,
                    "to": h.to_status,
                    "notes": h.notes,
                    "changed_by": h.changed_by,
                    "changed_at": h.changed_at.isoformat() if h.changed_at else None,
                }
                for h in history
            ],
        }


@app.get("/api/careers/applications/me")
def my_applications(email: str):
    with SessionLocal() as db:
        rows = (
            db.query(JobApplication)
            .filter(JobApplication.email_address == email)
            .order_by(JobApplication.created_at.desc())
            .all()
        )
        return [
            {
                "reference": r.reference,
                "position": r.job_position,
                "status": r.status,
                "submitted_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]


# ---------------------------------------------------------------------------
# File Upload
# ---------------------------------------------------------------------------
@app.post("/api/careers/upload")
def upload_document(file: UploadFile = File(...)):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"File type {ext} not allowed")
    contents = file.file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10 MB)")
    safe_name = f"{secrets.token_hex(8)}{ext}"
    dest = UPLOAD_DIR / safe_name
    with open(dest, "wb") as f:
        f.write(contents)
    return {"success": True, "file_name": file.filename, "stored_name": safe_name, "size": len(contents)}


@app.get("/api/careers/documents/{stored_name}")
def download_document(stored_name: str, x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    dest = UPLOAD_DIR / stored_name
    if not dest.exists():
        raise HTTPException(status_code=404, detail="Document not found")
    return FileResponse(path=dest, filename=stored_name)


# ---------------------------------------------------------------------------
# HR Admin Dashboard
# ---------------------------------------------------------------------------
@app.get("/api/careers/hr/dashboard")
def hr_dashboard(x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        total_apps = db.query(JobApplication).count()
        new_apps = db.query(JobApplication).filter(JobApplication.status == "new").count()
        under_review = db.query(JobApplication).filter(JobApplication.status == "under_review").count()
        shortlisted = db.query(JobApplication).filter(JobApplication.status == "shortlisted").count()
        interviews = db.query(JobApplication).filter(JobApplication.status == "interview_scheduled").count()
        selected = db.query(JobApplication).filter(JobApplication.status == "selected").count()
        rejected = db.query(JobApplication).filter(JobApplication.status == "rejected").count()
        active_vacancies = db.query(JobVacancy).filter(JobVacancy.status == "published").count()
        return {
            "total_applications": total_apps,
            "new_applications": new_apps,
            "under_review": under_review,
            "shortlisted": shortlisted,
            "interviews_scheduled": interviews,
            "selected_candidates": selected,
            "rejected_candidates": rejected,
            "active_vacancies": active_vacancies,
        }


@app.get("/api/careers/hr/applications")
def hr_applications(
    x_hr_key: str | None = Header(None),
    status: str | None = None,
    search: str | None = None,
    job: str | None = None,
):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        q = db.query(JobApplication)
        if status:
            q = q.filter(JobApplication.status == status)
        if search:
            q = q.filter(
                (JobApplication.full_name.ilike(f"%{search}%"))
                | (JobApplication.email_address.ilike(f"%{search}%"))
                | (JobApplication.mobile_number.ilike(f"%{search}%"))
            )
        if job:
            q = q.filter(JobApplication.job_position.ilike(f"%{job}%"))
        rows = q.order_by(JobApplication.created_at.desc()).all()
        return [
            {
                "id": r.id,
                "reference": r.reference,
                "position": r.job_position,
                "job_reference": r.job_reference,
                "name": r.full_name,
                "email": r.email_address,
                "phone": r.mobile_number,
                "status": r.status,
                "experience": r.availability_to_join is not None,
                "location": r.preferred_location,
                "submitted_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]


@app.get("/api/careers/hr/applications/{application_id}")
def hr_application_detail(application_id: int, x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        r = db.query(JobApplication).filter(JobApplication.id == application_id).first()
        if not r:
            raise HTTPException(status_code=404, detail="Application not found")
        docs = (
            db.query(CandidateDocument)
            .filter(CandidateDocument.application_id == application_id)
            .all()
        )
        edu = (
            db.query(CandidateEducation)
            .filter(CandidateEducation.candidate_id == r.candidate_id)
            .all()
        )
        exp = (
            db.query(CandidateExperience)
            .filter(CandidateExperience.candidate_id == r.candidate_id)
            .all()
        )
        skills = (
            db.query(CandidateSkill)
            .filter(CandidateSkill.candidate_id == r.candidate_id)
            .all()
        )
        return {
            "application": {
                "id": r.id,
                "reference": r.reference,
                "position": r.job_position,
                "status": r.status,
                "name": r.full_name,
                "email": r.email_address,
                "phone": r.mobile_number,
                "whatsapp": r.whatsapp_number,
                "address": r.current_address,
                "city": r.city,
                "country": r.country,
                "date_of_birth": r.date_of_birth.isoformat() if r.date_of_birth else None,
                "preferred_location": r.preferred_location,
                "employment_type": r.employment_type,
                "availability_to_join": r.availability_to_join.isoformat() if r.availability_to_join else None,
                "expected_salary": float(r.expected_salary) if r.expected_salary else None,
                "privacy_consent": r.privacy_consent,
                "submitted_at": r.created_at.isoformat() if r.created_at else None,
            },
            "education": [
                {
                    "qualification": e.qualification,
                    "institution": e.institution,
                    "year_of_completion": e.year_of_completion,
                    "certificates": e.additional_certificates,
                    "registration_number": e.nursing_registration_number,
                    "registration_authority": e.registration_authority,
                }
                for e in edu
            ],
            "experience": [
                {
                    "is_fresher": e.is_fresher,
                    "total_experience": e.total_experience,
                    "employer": e.previous_employer,
                    "position": e.previous_position,
                    "responsibilities": e.previous_responsibilities,
                }
                for e in exp
            ],
            "skills": [s.skill_name for s in skills],
            "documents": [
                {
                    "id": d.id,
                    "type": d.document_type,
                    "file_name": d.file_name,
                    "stored_name": d.file_path,
                }
                for d in docs
            ],
        }


@app.put("/api/careers/hr/applications/{application_id}/status")
def hr_update_status(
    application_id: int, data: ApplicationStatusUpdate, x_hr_key: str | None = Header(None)
):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        row = db.query(JobApplication).filter(JobApplication.id == application_id).first()
        if not row:
            raise HTTPException(status_code=404, detail="Application not found")
        from_status = row.status
        row.status = data.status
        db.add(
            ApplicationStatusHistory(
                application_id=row.id,
                from_status=from_status,
                to_status=data.status,
                changed_by=data.changed_by,
                notes=data.notes,
            )
        )
        db.commit()
        _audit_log(db, "hr", None, "update_status", "job_application", row.id, f"{from_status} -> {data.status}")
        return {"success": True, "message": f"Status updated to {data.status}"}


@app.get("/api/careers/hr/candidates")
def hr_candidates(x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        rows = db.query(Candidate).order_by(Candidate.created_at.desc()).all()
        return [
            {
                "id": r.id,
                "reference": r.reference,
                "email": r.email,
                "full_name": r.full_name,
                "phone": r.phone,
                "city": r.city,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]


# ---------------------------------------------------------------------------
# Interviews
# ---------------------------------------------------------------------------
@app.post("/api/careers/hr/interviews")
def schedule_interview(data: InterviewSchedule, x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        # Find application by reference in interviewer? No - we need application_id.
        # For simplicity, the frontend should send application_id. Here we accept it via query.
        raise HTTPException(status_code=501, detail="Use /api/careers/hr/applications/{id}/interview")


@app.post("/api/careers/hr/applications/{application_id}/interview")
def hr_schedule_interview(application_id: int, data: InterviewSchedule, x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        app_row = db.query(JobApplication).filter(JobApplication.id == application_id).first()
        if not app_row:
            raise HTTPException(status_code=404, detail="Application not found")
        row = Interview(
            application_id=application_id,
            interviewer=data.interviewer,
            interview_date=datetime.fromisoformat(data.interview_date),
            mode=data.mode,
            location_or_link=data.location_or_link,
            status="scheduled",
        )
        from_status = app_row.status
        app_row.status = "interview_scheduled"
        db.add(
            ApplicationStatusHistory(
                application_id=application_id,
                from_status=from_status,
                to_status="interview_scheduled",
                changed_by=data.interviewer,
                notes="Interview scheduled",
            )
        )
        db.commit()
        _send_recruitment_email(
            f"Interview scheduled - {app_row.reference}",
            [
                f"Dear {app_row.full_name},",
                f"An interview has been scheduled for {app_row.job_position}.",
                f"Interviewer: {data.interviewer}",
                f"Date/Time: {data.interview_date}",
                f"Mode: {data.mode}",
                f"Location/Link: {data.location_or_link or '-'}",
                "",
                "The Complete Health Care",
            ],
            app_row.email_address,
        )
        _audit_log(db, "hr", None, "schedule_interview", "interview", application_id)
        return {"success": True, "message": "Interview scheduled"}


@app.put("/api/careers/hr/interviews/{interview_id}")
def hr_update_interview(interview_id: int, data: InterviewUpdate, x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        row = db.query(Interview).filter(Interview.id == interview_id).first()
        if not row:
            raise HTTPException(status_code=404, detail="Interview not found")
        row.status = data.status
        if data.feedback is not None:
            row.feedback = data.feedback
        if data.interviewer is not None:
            row.interviewer = data.interviewer
        db.commit()
        _audit_log(db, "hr", None, "update_interview", "interview", interview_id)
        return {"success": True, "message": "Interview updated"}


@app.get("/api/careers/hr/interviews")
def hr_interviews(x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        rows = db.query(Interview).order_by(Interview.created_at.desc()).all()
        return [
            {
                "id": r.id,
                "application_id": r.application_id,
                "application_reference": r.application.reference if r.application else None,
                "candidate_name": r.application.full_name if r.application else None,
                "interviewer": r.interviewer,
                "interview_date": r.interview_date.isoformat() if r.interview_date else None,
                "mode": r.mode,
                "location_or_link": r.location_or_link,
                "status": r.status,
                "feedback": r.feedback,
            }
            for r in rows
        ]


# ---------------------------------------------------------------------------
# Job Offers
# ---------------------------------------------------------------------------
@app.post("/api/careers/hr/applications/{application_id}/offer")
def hr_create_offer(application_id: int, data: JobOfferCreate, x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        app_row = db.query(JobApplication).filter(JobApplication.id == application_id).first()
        if not app_row:
            raise HTTPException(status_code=404, detail="Application not found")
        row = JobOffer(
            application_id=application_id,
            proposed_salary=data.proposed_salary,
            joining_date=date.fromisoformat(data.joining_date),
            status="pending",
        )
        from_status = app_row.status
        app_row.status = "offer_sent"
        db.add(row)
        db.add(
            ApplicationStatusHistory(
                application_id=application_id,
                from_status=from_status,
                to_status="offer_sent",
                changed_by="hr",
                notes="Offer letter sent",
            )
        )
        db.commit()
        _send_recruitment_email(
            f"Job offer - {app_row.reference}",
            [
                f"Dear {app_row.full_name},",
                f"Congratulations! You have been selected for {app_row.job_position}.",
                f"Proposed salary: {data.proposed_salary}",
                f"Joining date: {data.joining_date}",
                "",
                "The Complete Health Care",
            ],
            app_row.email_address,
        )
        _audit_log(db, "hr", None, "create_offer", "job_offer", application_id)
        return {"success": True, "message": "Offer created"}


@app.put("/api/careers/hr/offers/{offer_id}")
def hr_update_offer(offer_id: int, data: JobOfferUpdate, x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        row = db.query(JobOffer).filter(JobOffer.id == offer_id).first()
        if not row:
            raise HTTPException(status_code=404, detail="Offer not found")
        row.status = data.status
        if data.status == "accepted":
            row.accepted_at = datetime.utcnow()
        db.commit()
        _audit_log(db, "hr", None, "update_offer", "job_offer", offer_id)
        return {"success": True, "message": f"Offer {data.status}"}


# ---------------------------------------------------------------------------
# Onboarding
# ---------------------------------------------------------------------------
@app.put("/api/careers/hr/applications/{application_id}/onboarding")
def hr_update_onboarding(
    application_id: int, data: OnboardingUpdate, x_hr_key: str | None = Header(None)
):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        row = db.query(OnboardingRecord).filter(OnboardingRecord.application_id == application_id).first()
        if not row:
            row = OnboardingRecord(application_id=application_id)
            db.add(row)
        for field, value in data.model_dump(exclude_unset=True).items():
            if value is not None:
                setattr(row, field, value)
        db.commit()
        _audit_log(db, "hr", None, "update_onboarding", "onboarding_record", application_id)
        return {"success": True, "message": "Onboarding updated"}


@app.get("/api/careers/hr/notifications")
def hr_notifications(x_hr_key: str | None = Header(None)):
    _require_hr_key(x_hr_key)
    with SessionLocal() as db:
        rows = db.query(RecruitmentNotification).order_by(RecruitmentNotification.sent_at.desc()).limit(50).all()
        return [
            {
                "id": r.id,
                "recipient_type": r.recipient_type,
                "recipient_email": r.recipient_email,
                "subject": r.subject,
                "email_sent": r.email_sent,
                "sent_at": r.sent_at.isoformat() if r.sent_at else None,
            }
            for r in rows
        ]
