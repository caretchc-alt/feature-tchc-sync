import type {
  AppointmentValues,
  CallbackValues,
  ContactValues,
} from "./schemas";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  (typeof window !== "undefined" &&
  window.location.hostname !== "localhost" &&
  window.location.hostname !== "127.0.0.1"
    ? ""
    : "http://localhost:8000");

export interface ApiSuccess {
  success: boolean;
  id: number;
  message: string;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    const detail =
      data && typeof data === "object" && "detail" in (data as object)
        ? String((data as { detail: unknown }).detail)
        : `Request failed (${res.status}). Please call us instead.`;
    throw new Error(detail);
  }
  return data as T;
}

export function submitAppointment(values: AppointmentValues) {
  return postJson<ApiSuccess>("/api/appointments", {
    name: values.name,
    phone: values.phone,
    email: values.email || null,
    service: values.service || null,
    preferred_date: values.preferredDate || null,
    preferred_time: values.preferredTime || null,
    message: values.message,
  });
}

export function submitContact(values: ContactValues) {
  return postJson<ApiSuccess>("/api/contacts", {
    name: values.name,
    phone: values.phone,
    email: values.email || null,
    message: values.message,
  });
}

export interface BackendService {
  slug: string;
  name: string;
}

/** Service catalogue from the backend (GET /api/services). */
export async function fetchServices(): Promise<BackendService[]> {
  const res = await fetch(`${API_BASE}/api/services`);
  if (!res.ok) {
    throw new Error(`Services unavailable (${res.status})`);
  }
  const data: unknown = await res.json();
  if (!Array.isArray(data)) return [];
  return data
    .filter((s) => typeof s === "object" && s !== null && "name" in s)
    .map((s) => {
      const o = s as Record<string, unknown>;
      return { slug: String(o.slug ?? ""), name: String(o.name) };
    })
    .filter((s) => s.name.length > 0);
}

export function submitCallback(values: CallbackValues) {
  return postJson<ApiSuccess>("/api/callback-request", {
    name: values.name,
    phone: values.phone,
    service: values.service || null,
    preferred_time: values.preferredTime || null,
  });
}

// ---------------------------------------------------------------------------
// Careers / Recruitment API
// ---------------------------------------------------------------------------

export interface JobCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface JobVacancy {
  id: number;
  reference: string;
  title: string;
  category_id: number | null;
  location: string;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  experience_min: number;
  experience_max: number | null;
  openings: number;
  deadline: string | null;
  qualifications: string | null;
  responsibilities: string | null;
  benefits: string | null;
  status: string;
  is_active: boolean;
  created_at: string | null;
}

export interface VacancyDetail extends JobVacancy {
  benefits_list: string[];
}

export interface ApplicationResult {
  success: boolean;
  id: number;
  reference: string;
  message: string;
}

export async function fetchCategories(): Promise<JobCategory[]> {
  const res = await fetch(`${API_BASE}/api/careers/categories`);
  if (!res.ok) return [];
  return res.json();
}

export async function fetchVacancies(status?: string): Promise<JobVacancy[]> {
  const url = `${API_BASE}/api/careers/vacancies${status ? `?status=${status}` : ""}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  return res.json();
}

export async function fetchVacancy(id: number): Promise<JobVacancy | null> {
  const res = await fetch(`${API_BASE}/api/careers/vacancies/${id}`);
  if (!res.ok) return null;
  return res.json();
}

export interface ApplicationValues {
  vacancy_id: number;
  full_name: string;
  date_of_birth: string | null;
  mobile_number: string;
  whatsapp_number: string | null;
  email_address: string;
  current_address: string | null;
  city: string | null;
  country: string | null;
  preferred_location: string | null;
  employment_type: string | null;
  availability_to_join: string | null;
  expected_salary: number | null;
  highest_qualification: string | null;
  institution_name: string | null;
  year_of_completion: number | null;
  additional_certificates: string | null;
  nursing_registration_number: string | null;
  registration_authority: string | null;
  registration_validity: string | null;
  is_fresher: boolean;
  total_experience: number;
  previous_employer: string | null;
  previous_position: string | null;
  previous_responsibilities: string | null;
  skills: string[];
  privacy_consent: boolean;
}

export async function submitApplication(values: ApplicationValues): Promise<ApplicationResult> {
  const res = await fetch(`${API_BASE}/api/careers/apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    const detail =
      data && typeof data === "object" && "detail" in (data as object)
        ? String((data as { detail: unknown }).detail)
        : `Application failed (${res.status}). Please call us instead.`;
    throw new Error(detail);
  }
  return data as ApplicationResult;
}

export async function fetchApplicationStatus(reference: string) {
  const res = await fetch(`${API_BASE}/api/careers/application-status/${reference}`);
  if (!res.ok) return null;
  return res.json();
}

export interface CandidateRegister {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  whatsapp?: string;
  date_of_birth?: string;
  current_address?: string;
  city?: string;
  country?: string;
}

export async function registerCandidate(values: CandidateRegister) {
  return postJson<{ success: boolean; id: number; reference: string; message: string }>(
    "/api/careers/auth/register",
    values,
  );
}

export interface CandidateLogin {
  email: string;
  password: string;
}

export async function loginCandidate(values: CandidateLogin) {
  return postJson<{ access_token: string; token_type: string; candidate: any }>(
    "/api/careers/auth/login",
    values,
  );
}

// HR Admin
export async function hrFetchDashboard(xHrKey: string) {
  const res = await fetch(`${API_BASE}/api/careers/hr/dashboard`, {
    headers: { "x-hr-key": xHrKey },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function hrFetchApplications(xHrKey: string, params?: { status?: string; search?: string; job?: string }) {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);
  if (params?.job) qs.set("job", params.job);
  const res = await fetch(`${API_BASE}/api/careers/hr/applications?${qs}`, {
    headers: { "x-hr-key": xHrKey },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function hrUpdateApplicationStatus(
  applicationId: number,
  status: string,
  notes: string | null,
  xHrKey: string,
  changedBy: string = "HR",
) {
  return postJsonWithHeaders<{ success: boolean; message: string }>(
    `/api/careers/hr/applications/${applicationId}/status`,
    { status, notes, changed_by: changedBy },
    { "x-hr-key": xHrKey },
  );
}

async function postJsonWithHeaders<T>(
  path: string,
  body: unknown,
  extraHeaders: Record<string, string> = {}
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...extraHeaders },
    body: JSON.stringify(body),
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    const detail =
      data && typeof data === "object" && "detail" in (data as object)
        ? String((data as { detail: unknown }).detail)
        : `Request failed (${res.status})`;
    throw new Error(detail);
  }
  return data as T;
}
