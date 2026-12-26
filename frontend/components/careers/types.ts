export interface CareerJob {
  id: number;
  job_id: string;
  title: string;
  category: string;
  location: string;
  experience: string;
  vacancies: number;
  description: string;
  image: string;
  image_url: string;
  is_active: boolean;
}

export interface CareerApplicationConfirmation {
  application_id: string;
  job_id: string;
  job_title: string;
  applicant_name: string;
  mobile: string;
  status: string;
  created_at?: string;
}
