"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { API_BASE } from "@/lib/api";
import FileUploadField from "./FileUploadField";
import type { CareerJob } from "./types";

interface ApplicationFormProps {
  job: CareerJob;
}

const MOBILE_RE = /^(?:\+91[\s\-]?|0)?[6-9]\d{9}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function ApplicationForm({ job }: ApplicationFormProps) {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [qualification, setQualification] = useState("");
  const [experience, setExperience] = useState("");
  const [currentLocation, setCurrentLocation] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [expectedSalary, setExpectedSalary] = useState("");
  const [resume, setResume] = useState<File | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      next.fullName = "Please enter your full name (at least 2 characters).";
    }
    if (!MOBILE_RE.test(mobile.trim())) {
      next.mobile = "Please enter a valid 10-digit Indian mobile number.";
    }
    if (!EMAIL_RE.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!qualification.trim()) {
      next.qualification = "Please enter your highest qualification.";
    }
    if (!experience.trim()) {
      next.experience = "Please enter your total experience.";
    }
    if (!currentLocation.trim()) {
      next.currentLocation = "Please enter your current location.";
    }
    if (!preferredLocation.trim()) {
      next.preferredLocation = "Please enter your preferred work location.";
    }
    if (!expectedSalary.trim()) {
      next.expectedSalary = "Please enter your expected monthly salary.";
    }

    if (!resume) {
      next.resume = "Please upload your resume (PDF, DOC, or DOCX).";
    } else {
      const ext = resume.name.split(".").pop()?.toLowerCase() ?? "";
      if (!["pdf", "doc", "docx"].includes(ext)) {
        next.resume = "Resume must be a PDF, DOC, or DOCX file.";
      } else if (resume.size > 5 * 1024 * 1024) {
        next.resume = "Resume size must be 5 MB or less.";
      }
    }

    if (!photo) {
      next.photo = "Please upload your passport-size photo (JPG or PNG).";
    } else {
      const ext = photo.name.split(".").pop()?.toLowerCase() ?? "";
      if (!["jpg", "jpeg", "png"].includes(ext)) {
        next.photo = "Photo must be a JPG or PNG image.";
      } else if (photo.size > 2 * 1024 * 1024) {
        next.photo = "Photo size must be 2 MB or less.";
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate() || !resume || !photo) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("job_id", job.job_id);
      formData.append("full_name", fullName.trim());
      formData.append("mobile", mobile.trim());
      formData.append("email", email.trim());
      formData.append("qualification", qualification.trim());
      formData.append("experience", experience.trim());
      formData.append("current_location", currentLocation.trim());
      formData.append("preferred_location", preferredLocation.trim());
      formData.append("expected_salary", expectedSalary.trim());
      formData.append("resume", resume);
      formData.append("photo", photo);

      const res = await fetch(`${API_BASE}/api/careers/apply`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          data?.detail || `Failed to submit application (${res.status}).`
        );
      }

      router.push(`/careers/confirmation/${encodeURIComponent(data.application_id)}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to submit your application right now. Please try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8"
    >
      <div className="mb-6 border-b border-line pb-5">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-healing">
          01 &middot; Candidate Details
        </p>
        <h2 className="mt-2 font-serif text-2xl font-medium text-ink sm:text-3xl">
          Applying for {job.job_id} - {job.title}
        </h2>
        <p className="mt-1.5 text-sm text-body">
          Please fill in your details accurately. Our HR team in Chennai will review your
          application and reach out to you.
        </p>
      </div>

      {submitError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {submitError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="fullName"
            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
          >
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Priya Sundaram"
            className="w-full rounded-xl border border-line bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-healing focus:bg-white"
          />
          {errors.fullName && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="mobile"
            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
          >
            Mobile Number <span className="text-red-600">*</span>
          </label>
          <input
            id="mobile"
            type="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="e.g. 9876543210"
            className="w-full rounded-xl border border-line bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-healing focus:bg-white"
          />
          {errors.mobile && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.mobile}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
          >
            Email ID <span className="text-red-600">*</span>
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. priya@example.com"
            className="w-full rounded-xl border border-line bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-healing focus:bg-white"
          />
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="qualification"
            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
          >
            Qualification <span className="text-red-600">*</span>
          </label>
          <input
            id="qualification"
            type="text"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            placeholder="e.g. B.Sc. Nursing / GNM / 12th Pass"
            className="w-full rounded-xl border border-line bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-healing focus:bg-white"
          />
          {errors.qualification && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.qualification}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="experience"
            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
          >
            Total Experience <span className="text-red-600">*</span>
          </label>
          <input
            id="experience"
            type="text"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder="e.g. 2 Years"
            className="w-full rounded-xl border border-line bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-healing focus:bg-white"
          />
          {errors.experience && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.experience}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="expectedSalary"
            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
          >
            Expected Salary (Monthly) <span className="text-red-600">*</span>
          </label>
          <input
            id="expectedSalary"
            type="text"
            value={expectedSalary}
            onChange={(e) => setExpectedSalary(e.target.value)}
            placeholder="e.g. ₹22,000 / month"
            className="w-full rounded-xl border border-line bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-healing focus:bg-white"
          />
          {errors.expectedSalary && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.expectedSalary}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="currentLocation"
            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
          >
            Current Location <span className="text-red-600">*</span>
          </label>
          <input
            id="currentLocation"
            type="text"
            value={currentLocation}
            onChange={(e) => setCurrentLocation(e.target.value)}
            placeholder="e.g. Mugalivakkam, Chennai"
            className="w-full rounded-xl border border-line bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-healing focus:bg-white"
          />
          {errors.currentLocation && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.currentLocation}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="preferredLocation"
            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
          >
            Preferred Location <span className="text-red-600">*</span>
          </label>
          <input
            id="preferredLocation"
            type="text"
            value={preferredLocation}
            onChange={(e) => setPreferredLocation(e.target.value)}
            placeholder="e.g. Anna Nagar / Adyar / Anywhere in Chennai"
            className="w-full rounded-xl border border-line bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-healing focus:bg-white"
          />
          {errors.preferredLocation && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.preferredLocation}</p>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <FileUploadField
          id="resume"
          label="Upload Resume"
          accept=".pdf,.doc,.docx"
          helperText="Accepted formats: PDF, DOC, DOCX (Max 5 MB)"
          file={resume}
          error={errors.resume}
          onChange={setResume}
        />

        <FileUploadField
          id="photo"
          label="Upload Photo"
          accept=".jpg,.jpeg,.png"
          helperText="Accepted formats: JPG, PNG (Max 2 MB)"
          file={photo}
          error={errors.photo}
          onChange={setPhoto}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <p className="text-xs text-body">
          By submitting, you agree to be contacted by The Complete Health Care HR team.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-full bg-healing px-8 py-3.5 text-sm font-semibold text-white shadow-cta transition hover:bg-healing-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting Application..." : "Submit Application"}
        </button>
      </div>
    </form>
  );
}
