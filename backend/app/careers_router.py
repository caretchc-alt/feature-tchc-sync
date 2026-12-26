"""Careers & Job Opportunities API router for TCHC."""

import os
import re
import secrets
from datetime import datetime
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from pydantic import BaseModel
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text, or_
from sqlalchemy.orm import Session

CAREERS_UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads" / "careers"
CAREERS_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MOBILE_REGEX = re.compile(r"^(?:\+91[\s\-]?|0)?[6-9]\d{9}$")
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

RESUME_ALLOWED_EXTS = {".pdf", ".doc", ".docx"}
RESUME_MAX_BYTES = 5 * 1024 * 1024  # 5 MB

PHOTO_ALLOWED_EXTS = {".jpg", ".jpeg", ".png"}
PHOTO_MAX_BYTES = 2 * 1024 * 1024  # 2 MB

SEED_JOBS = [
    {
        "job_id": "TCHC-001",
        "title": "Staff Nurse",
        "category": "Nursing",
        "location": "Chennai (Mugalivakkam & Across Chennai)",
        "experience": "1-3 Years",
        "vacancies": 6,
        "description": (
            "Provide skilled nursing care, vital signs monitoring, medication administration, "
            "and post-hospitalisation support for patients at home across Chennai."
        ),
        "image_url": "/images/careers/tchc-001-staff-nurse.webp",
        "is_active": True,
    },
    {
        "job_id": "TCHC-002",
        "title": "Home Care Nurse",
        "category": "Nursing",
        "location": "Chennai (Anna Nagar, Adyar & Velachery)",
        "experience": "1-4 Years",
        "vacancies": 8,
        "description": (
            "Deliver compassionate 12-hour or 24-hour bedside nursing care inside patient homes, "
            "including wound dressing, IV/injection support, and family education."
        ),
        "image_url": "/images/careers/tchc-002-home-care-nurse.webp",
        "is_active": True,
    },
    {
        "job_id": "TCHC-003",
        "title": "GNM Nurse",
        "category": "Nursing",
        "location": "Chennai",
        "experience": "1-5 Years",
        "vacancies": 5,
        "description": (
            "General Nursing and Midwifery qualified nurse to perform clinical assessments, "
            "tracheostomy and Ryles tube care, and coordinate with visiting physicians."
        ),
        "image_url": "/images/careers/tchc-003-gnm-nurse.webp",
        "is_active": True,
    },
    {
        "job_id": "TCHC-004",
        "title": "B.Sc. Nurse",
        "category": "Nursing",
        "location": "Chennai",
        "experience": "2-5 Years",
        "vacancies": 4,
        "description": (
            "B.Sc. Nursing graduate to manage ICU-at-home setups, cardiac/respiratory monitoring, "
            "clinical documentation, and quality care protocols."
        ),
        "image_url": "/images/careers/tchc-004-bsc-nurse.webp",
        "is_active": True,
    },
    {
        "job_id": "TCHC-005",
        "title": "Caregiver",
        "category": "Elder Care",
        "location": "Chennai (All Zones)",
        "experience": "0-3 Years",
        "vacancies": 10,
        "description": (
            "Support elderly clients with safe walking, mobility assistance, personal hygiene, "
            "companionship, and timely medication reminders in a warm home environment."
        ),
        "image_url": "/images/careers/tchc-005-caregiver.webp",
        "is_active": True,
    },
    {
        "job_id": "TCHC-006",
        "title": "Caretaker",
        "category": "Elder Care",
        "location": "Chennai",
        "experience": "0-2 Years",
        "vacancies": 8,
        "description": (
            "Assist seniors and recovering patients with indoor mobility, transfers, daily routines, "
            "and attentive bedside support."
        ),
        "image_url": "/images/careers/tchc-006-caretaker.webp",
        "is_active": True,
    },
    {
        "job_id": "TCHC-007",
        "title": "Nanny / Baby Caregiver",
        "category": "Childcare",
        "location": "Chennai",
        "experience": "1-4 Years",
        "vacancies": 5,
        "description": (
            "Provide gentle, hygienic newborn and infant care, feeding support, sleep routine "
            "assistance, and mother-baby wellness support at home."
        ),
        "image_url": "/images/careers/tchc-007-nanny-baby-caregiver.webp",
        "is_active": True,
    },
    {
        "job_id": "TCHC-008",
        "title": "Patient Care Assistant",
        "category": "Patient Care",
        "location": "Chennai",
        "experience": "0-3 Years",
        "vacancies": 7,
        "description": (
            "Help bedridden and post-operative patients with mobility, meal assistance, "
            "hygiene, and daily comfort under nursing supervision."
        ),
        "image_url": "/images/careers/tchc-008-patient-care-assistant.webp",
        "is_active": True,
    },
]


def create_careers_router(Base, get_db):
    class CareerJob(Base):
        __tablename__ = "jobs"

        id = Column(Integer, primary_key=True, index=True)
        job_id = Column(String(32), unique=True, index=True, nullable=False)
        title = Column(String(160), nullable=False)
        category = Column(String(80), nullable=False)
        location = Column(String(160), nullable=False)
        experience = Column(String(80), nullable=False)
        vacancies = Column(Integer, nullable=False, default=1)
        description = Column(Text, nullable=False)
        image_url = Column(String(255), nullable=False)
        is_active = Column(Boolean, nullable=False, default=True)
        created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
        updated_at = Column(
            DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
        )

    class CareerJobApplication(Base):
        __tablename__ = "career_job_applications"

        id = Column(Integer, primary_key=True, index=True)
        application_id = Column(String(64), unique=True, index=True, nullable=False)
        job_id = Column(String(32), ForeignKey("jobs.job_id"), nullable=False, index=True)
        full_name = Column(String(160), nullable=False)
        mobile = Column(String(32), nullable=False)
        email = Column(String(160), nullable=False)
        qualification = Column(String(160), nullable=False)
        experience = Column(String(80), nullable=False)
        current_location = Column(String(160), nullable=False)
        preferred_location = Column(String(160), nullable=False)
        expected_salary = Column(String(80), nullable=False)
        resume_path = Column(String(255), nullable=False)
        photo_path = Column(String(255), nullable=False)
        status = Column(String(64), nullable=False, default="Application Received")
        created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    def seed_career_jobs(db: Session) -> None:
        for item in SEED_JOBS:
            existing = db.query(CareerJob).filter(CareerJob.job_id == item["job_id"]).first()
            if not existing:
                db.add(CareerJob(**item))
        db.commit()

    def serialize_job(job: CareerJob) -> dict:
        return {
            "id": job.id,
            "job_id": job.job_id,
            "title": job.title,
            "category": job.category,
            "location": job.location,
            "experience": job.experience,
            "vacancies": job.vacancies,
            "description": job.description,
            "image": job.image_url,
            "image_url": job.image_url,
            "is_active": job.is_active,
        }

    router = APIRouter(prefix="/api/careers", tags=["careers"])

    @router.get("/jobs")
    def list_jobs(
        search: Optional[str] = Query(default=None),
        category: Optional[str] = Query(default=None),
        location: Optional[str] = Query(default=None),
        experience: Optional[str] = Query(default=None),
        db: Session = Depends(get_db),
    ):
        query = db.query(CareerJob).filter(CareerJob.is_active.is_(True))
        if search and search.strip():
            term = f"%{search.strip()}%"
            query = query.filter(
                or_(
                    CareerJob.job_id.ilike(term),
                    CareerJob.title.ilike(term),
                    CareerJob.description.ilike(term),
                    CareerJob.category.ilike(term),
                    CareerJob.location.ilike(term),
                )
            )
        if category and category.strip() and category.strip().lower() != "all":
            query = query.filter(CareerJob.category.ilike(f"%{category.strip()}%"))
        if location and location.strip() and location.strip().lower() != "all":
            query = query.filter(CareerJob.location.ilike(f"%{location.strip()}%"))
        if experience and experience.strip() and experience.strip().lower() != "all":
            query = query.filter(CareerJob.experience.ilike(f"%{experience.strip()}%"))

        jobs = query.order_by(CareerJob.job_id.asc()).all()
        return {"jobs": [serialize_job(j) for j in jobs], "total": len(jobs)}

    @router.get("/jobs/{job_id}")
    def get_job(job_id: str, db: Session = Depends(get_db)):
        job = (
            db.query(CareerJob)
            .filter(CareerJob.job_id == job_id.strip().upper(), CareerJob.is_active.is_(True))
            .first()
        )
        if not job:
            raise HTTPException(status_code=404, detail=f"Job {job_id} not found")
        return serialize_job(job)

    @router.post("/apply")
    async def submit_application(
        job_id: str = Form(...),
        full_name: str = Form(...),
        mobile: str = Form(...),
        email: str = Form(...),
        qualification: str = Form(...),
        experience: str = Form(...),
        current_location: str = Form(...),
        preferred_location: str = Form(...),
        expected_salary: str = Form(...),
        resume: UploadFile = File(...),
        photo: UploadFile = File(...),
        db: Session = Depends(get_db),
    ):
        clean_job_id = job_id.strip().upper()
        job = (
            db.query(CareerJob)
            .filter(CareerJob.job_id == clean_job_id, CareerJob.is_active.is_(True))
            .first()
        )
        if not job:
            raise HTTPException(status_code=404, detail=f"Job {job_id} not found")

        if len(full_name.strip()) < 2:
            raise HTTPException(status_code=422, detail="Full name must be at least 2 characters.")
        if not MOBILE_REGEX.match(mobile.strip()):
            raise HTTPException(
                status_code=422,
                detail="Please enter a valid 10-digit Indian mobile number.",
            )
        if not EMAIL_REGEX.match(email.strip()):
            raise HTTPException(status_code=422, detail="Please enter a valid email address.")

        # Validate resume
        resume_ext = Path(resume.filename or "").suffix.lower()
        if resume_ext not in RESUME_ALLOWED_EXTS:
            raise HTTPException(
                status_code=422,
                detail="Resume must be a PDF, DOC, or DOCX file.",
            )
        resume_bytes = await resume.read()
        if len(resume_bytes) == 0 or len(resume_bytes) > RESUME_MAX_BYTES:
            raise HTTPException(
                status_code=422,
                detail="Resume file size must be between 1 byte and 5 MB.",
            )

        # Validate photo
        photo_ext = Path(photo.filename or "").suffix.lower()
        if photo_ext not in PHOTO_ALLOWED_EXTS:
            raise HTTPException(
                status_code=422,
                detail="Photo must be a JPG or PNG image.",
            )
        photo_bytes = await photo.read()
        if len(photo_bytes) == 0 or len(photo_bytes) > PHOTO_MAX_BYTES:
            raise HTTPException(
                status_code=422,
                detail="Photo file size must be between 1 byte and 2 MB.",
            )

        # Generate unique Application ID: APP-TCHC-2026-0001
        year = datetime.utcnow().year
        count = db.query(CareerJobApplication).count() + 1
        app_id = f"APP-TCHC-{year}-{count:04d}"
        while (
            db.query(CareerJobApplication)
            .filter(CareerJobApplication.application_id == app_id)
            .first()
        ):
            count += 1
            app_id = f"APP-TCHC-{year}-{count:04d}"

        token = secrets.token_hex(4)
        resume_filename = f"{app_id}_resume_{token}{resume_ext}"
        photo_filename = f"{app_id}_photo_{token}{photo_ext}"

        resume_dest = CAREERS_UPLOAD_DIR / resume_filename
        photo_dest = CAREERS_UPLOAD_DIR / photo_filename
        resume_dest.write_bytes(resume_bytes)
        photo_dest.write_bytes(photo_bytes)

        application = CareerJobApplication(
            application_id=app_id,
            job_id=job.job_id,
            full_name=full_name.strip(),
            mobile=mobile.strip(),
            email=email.strip(),
            qualification=qualification.strip(),
            experience=experience.strip(),
            current_location=current_location.strip(),
            preferred_location=preferred_location.strip(),
            expected_salary=expected_salary.strip(),
            resume_path=str(resume_dest),
            photo_path=str(photo_dest),
            status="Application Received",
        )
        db.add(application)
        db.commit()
        db.refresh(application)

        return {
            "application_id": application.application_id,
            "job_id": job.job_id,
            "job_title": job.title,
            "applicant_name": application.full_name,
            "mobile": application.mobile,
            "status": application.status,
        }

    @router.get("/applications/{application_id}")
    def get_application(application_id: str, db: Session = Depends(get_db)):
        app_record = (
            db.query(CareerJobApplication)
            .filter(CareerJobApplication.application_id == application_id.strip().upper())
            .first()
        )
        if not app_record:
            raise HTTPException(
                status_code=404,
                detail=f"Application {application_id} not found",
            )
        job = db.query(CareerJob).filter(CareerJob.job_id == app_record.job_id).first()
        return {
            "application_id": app_record.application_id,
            "job_id": app_record.job_id,
            "job_title": job.title if job else app_record.job_id,
            "applicant_name": app_record.full_name,
            "mobile": app_record.mobile,
            "status": app_record.status,
            "created_at": app_record.created_at.isoformat(),
        }

    return router, seed_career_jobs
