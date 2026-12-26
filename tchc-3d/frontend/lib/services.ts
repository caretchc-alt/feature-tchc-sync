/**
 * Master services data for TCHC.
 * Content below is copied verbatim from the original site's
 * src/data/services.js, src/data/additionalCare.js and the
 * serviceDetails map in src/pages/ServicePage.jsx. Do not invent
 * new services or rewrite medical copy.
 */

export type ServiceVariant = "standard" | "elder" | "clinical";

export interface Service {
  /** URL slug used at /care/<slug> */
  slug: string;
  /** Card / display name */
  name: string;
  /** Long detail title (core services) */
  title: string;
  category: string;
  /** Short one-line summary for cards */
  summary: string;
  description: string;
  features: string[];
  image: string;
  alt: string;
  /** Canonical public path for this service */
  path: string;
  variant: ServiceVariant;
  /** 3D diorama key for the detail hero */
  scene: string;
  /** "core" = the original 11 Anna Nagar services; "additional" = the extra 12 */
  group: "core" | "additional";
  /** SEO landing path for core services */
  seoPath?: string;
  /** Human location label for the SEO landing H1 */
  seoTitle?: string;
}

const coreRaw: Array<
  Pick<
    Service,
    | "slug"
    | "name"
    | "title"
    | "category"
    | "summary"
    | "description"
    | "features"
    | "image"
    | "alt"
    | "seoPath"
    | "seoTitle"
    | "scene"
  >
> = [
  {
    slug: "injection",
    name: "Injection & Infusion",
    title: "Injection & Infusion Services",
    category: "Clinical nursing",
    summary: "Clinical nursing support at home",
    description:
      "Professional injection and infusion support at home, delivered by trained nursing staff with attention to hygiene, comfort, and your care plan.",
    features: ["Nurse-led administration", "Hygiene and comfort", "Observation during care"],
    image: "/services/injection.jpg",
    alt: "Nurse administering an injection to a patient at home",
    // TODO: Replace image. Current shows elderly assistance, not injection.
    // Required: Nurse administering injection with syringe and gloves.
    seoPath: "/injectionAndInfusionServicesInAnnaNagar",
    seoTitle: "Injection & Infusion Services",
    scene: "syringe",
  },
  {
    slug: "dressing",
    name: "Dressing Care",
    title: "Dressing Care Services",
    category: "Recovery support",
    summary: "Careful wound care for recovery",
    description:
      "Careful wound cleaning, dressing changes, and follow-up support to help make recovery at home safer and more comfortable.",
    features: ["Wound cleaning", "Dressing changes", "Healing progress checks"],
    image: "/services/dressing.jpg",
    alt: "Nurse changing a patient's wound dressing with sterile gauze",
    // TODO: Replace image. Current shows consultation, not wound dressing.
    // Required: Nurse changing wound dressing with sterile gauze and medical supplies.
    seoPath: "/dressingCareServicesInAnnaNagar",
    seoTitle: "Dressing Care Services",
    scene: "bandage",
  },
  {
    slug: "nursing",
    name: "Home Nursing",
    title: "Home Nursing Services",
    category: "Nursing at home",
    summary: "Skilled nursing for everyday needs",
    description:
      "Skilled nursing at home for ongoing health needs, recovery, and support with care routines, planned around each patient and family.",
    features: ["Daily nursing routines", "Post-hospital support", "Family care guidance"],
    image: "/services/nursing.jpg",
    alt: "Home nurse checking an elderly patient's blood pressure",
    // KEEP - appropriate home nursing image.
    seoPath: "/homeNursingServicesInAnnaNagar",
    seoTitle: "Home Nursing Services",
    scene: "carekit",
  },
  {
    slug: "elder",
    name: "Elder Care",
    title: "Elder Care Services",
    category: "Support for older adults",
    summary: "Thoughtful support for older adults",
    description:
      "Warm, respectful assistance with daily routines, mobility, medication reminders, and companionship for older adults at home.",
    features: ["Mobility assistance", "Daily personal care", "Companionship"],
    image: "/services/elder.jpg",
    alt: "Caregiver assisting an older adult with daily routines at home",
    // TODO: Improve image. Current shows BP examination by doctor.
    // Required: More representative of daily elderly care (mobility, companionship, daily living).
    seoPath: "/elderCareServicesInAnnaNagar",
    seoTitle: "Elder Care Services",
    scene: "elder-home",
  },
  {
    slug: "patient",
    name: "Patient Home Care",
    title: "Patient Home Care Services",
    category: "Personalised patient care",
    summary: "Personal care shaped around each patient",
    description:
      "Personalised support for patients who need help at home, combining attentive caregiving with nursing support suited to their needs.",
    features: ["Daily living assistance", "Care routine support", "Family updates"],
    image: "/services/patient.jpg",
    alt: "Home-care nurse assisting a patient with personal care in a bedroom",
    // TODO: Replace image. Current shows outdoor cleaning work, completely unrelated.
    // Required: Home-care nurse assisting patient with personal care in a bedroom.
    seoPath: "/patientHomeCareServicesInAnnaNagar",
    seoTitle: "Patient Home Care Services",
    scene: "elder-home",
  },
  {
    slug: "tracheostomy",
    name: "Tracheostomy Care",
    title: "Tracheostomy Nursing Care",
    category: "Specialist nursing",
    summary: "Specialist airway care with family guidance",
    description:
      "Specialist home nursing support for tracheostomy care, including hygiene, observation, and family guidance as part of an individual care plan.",
    features: ["Stoma hygiene", "Airway care support", "Observation and guidance"],
    image: "/services/tracheostomy.jpg",
    alt: "Nurse providing tracheostomy tube and stoma care",
    // TODO: Replace image. Current shows BP checking, not tracheostomy care.
    // Required: Nurse providing tracheostomy tube and stoma care with clinical supplies.
    seoPath: "/tracheostomyNursingCareServicesInAnnaNagar",
    seoTitle: "Tracheostomy Nursing Care",
    scene: "clinical",
  },
  {
    slug: "ryles",
    name: "Ryles Tube Feeding",
    title: "Ryles Tube Feeding Services",
    category: "Specialist nursing",
    summary: "Safe feeding support in familiar surroundings",
    description:
      "At-home nursing assistance with Ryles tube feeding, safe positioning, hygiene, and monitoring in line with the patient’s care instructions.",
    features: ["Feeding routine assistance", "Safe positioning", "Clean handling"],
    image: "/services/ryles.jpg",
    alt: "Nurse providing feeding through a Ryles tube",
    // TODO: Replace image. Current shows BP checking, not tube feeding.
    // Required: Nurse providing prescribed feeding through a Ryles tube.
    seoPath: "/rylesTubeFeedingServicesInAnnaNagar",
    seoTitle: "Ryles Tube Feeding Services",
    scene: "clinical",
  },
  {
    slug: "bedridden",
    name: "Bedridden Patient Care",
    title: "Bedridden Patient Care",
    category: "Bedside support",
    summary: "Comfort and assistance at the bedside",
    description:
      "Dependable bedside support for people with limited mobility, including daily care, comfort, positioning, and assistance for family caregivers.",
    features: ["Comfort and positioning", "Personal care", "Support for family caregivers"],
    image: "/services/bedridden.jpg",
    alt: "Caregiver attending to a bedridden patient at the bedside",
    // KEEP - appropriate bedridden patient care image.
    seoPath: "/bedriddenPatientServicesInAnnaNagar",
    seoTitle: "Bedridden Patient Care Services",
    scene: "elder-home",
  },
  {
    slug: "physio",
    name: "Physiotherapy",
    title: "Physiotherapy Services",
    category: "Movement and recovery",
    summary: "Guided movement for strength and mobility",
    description:
      "Convenient physiotherapy at home to support mobility, strength, and recovery through exercises guided by a care professional.",
    features: ["Guided exercises", "Mobility and balance", "Recovery at home"],
    image: "/services/physio.jpg",
    alt: "Physiotherapist guiding patient through mobility exercises at home",
    // TODO: Improve image. Current shows nurse holding arm without clear exercise.
    // Required: Clear physiotherapy exercise scene with patient and therapist.
    seoPath: "/physiotherapyServicesInAnnaNagar",
    seoTitle: "Physiotherapy Services",
    scene: "physio",
  },
  {
    slug: "elderHome",
    name: "Elder Home Care",
    title: "Elder Home Care Services",
    category: "Everyday assistance",
    summary: "Daily living help and companionship",
    description:
      "Personal assistance and companionship for older adults who want to continue living safely and comfortably in familiar surroundings.",
    features: ["Daily routine support", "Companionship", "Help around the home"],
    image: "/services/elderHome.jpg",
    alt: "Home attendant supporting an older adult with daily living at home",
    // TODO: Improve image. Current shows leg examination rather than everyday assistance.
    // Required: Everyday assistance scene - daily routine support, companionship.
    seoPath: "/elderHomeCareServicesInAnnaNagar",
    seoTitle: "Elder Home Care Services",
    scene: "elder-home",
  },
  {
    slug: "hospital",
    name: "Hospital Visit Assistant",
    title: "Hospital Visit Assistant Services",
    category: "Help beyond home",
    summary: "A reassuring companion for appointments",
    description:
      "A supportive companion for hospital visits who can help with travel, navigation, and practical assistance during appointments.",
    features: ["Visit coordination", "Travel assistance", "A reassuring companion"],
    image: "/services/hospital.jpg",
    alt: "Nurse assisting an elderly person during a hospital visit",
    // KEEP - suitable hospital visit assistant image.
    seoPath: "/hospitalVisitAssistantServicesInAnnaNagar",
    seoTitle: "Hospital Visit Assistant Services",
    scene: "elder-home",
  },
];

const variantForCore: Record<string, ServiceVariant> = {
  injection: "standard",
  dressing: "standard",
  nursing: "standard",
  elder: "elder",
  patient: "elder",
  bedridden: "elder",
  elderHome: "elder",
  hospital: "elder",
  tracheostomy: "clinical",
  ryles: "clinical",
  physio: "clinical",
};

export const coreServices: Service[] = coreRaw.map((s) => ({
  ...s,
  path: `/care/${s.slug}`,
  variant: variantForCore[s.slug] ?? "standard",
  group: "core",
}));

interface AdditionalRaw {
  slug: string;
  name: string;
  category: string;
  description: string;
  features: string[];
  image: string;
  alt: string;
  scene: string;
  variant: ServiceVariant;
}

const additionalRaw: AdditionalRaw[] = [
  {
    slug: "doctor-visit-at-home",
    name: "Doctor Visit at Home",
    category: "Doctor home visit",
    description:
      "Arrange a doctor visit at home for an assessment, health questions, and guidance on suitable next steps.",
    features: ["Home visit request", "Health assessment", "Care plan guidance"],
    image: "/services/doctor-visit-at-home.jpg",
    alt: "Doctor examining a patient during a home visit",
    // TODO: Improve image. Current setting looks more like a clinic than a home.
    // Required: Doctor visiting patient in a home setting.
    scene: "carekit",
    variant: "standard",
  },
  {
    slug: "general-check-up-at-home",
    name: "General Check-up at Home",
    category: "Preventive care",
    description:
      "Request a convenient general health check at home, with the care team helping coordinate the visit.",
    features: ["Routine health review", "Convenient home visit", "Next-step guidance"],
    image: "/services/general-check-up-at-home.jpg",
    alt: "Nurse checking BP and temperature of a patient at home",
    // TODO: Replace image. Current shows community/public health activity, not home check-up.
    // Required: Nurse checking BP and temperature of a patient at home.
    scene: "carekit",
    variant: "standard",
  },
  {
    slug: "palliative-care",
    name: "Palliative Care",
    category: "Comfort-focused care",
    description:
      "Compassionate support for people living with serious illness, planned around comfort, dignity, and family needs.",
    features: ["Comfort and daily support", "Family communication", "Care coordination"],
    image: "/services/palliative-care.jpg",
    alt: "Nurse providing compassionate bedside care to a seriously ill patient",
    // TODO: Replace image. Current shows a group meeting, not individual patient care.
    // Required: Nurse providing compassionate bedside care to a seriously ill patient.
    scene: "elder-home",
    variant: "elder",
  },
  {
    slug: "supportive-care",
    name: "Supportive Care",
    category: "Everyday assistance",
    description:
      "Practical, respectful help at home for patients and families managing changing care needs.",
    features: ["Daily routine support", "Personal assistance", "Family guidance"],
image: "/services/supportive-care.jpg",
    alt: "Nurse supporting an older adult at home",
    // KEEP - suitable supportive care image.
    scene: "elder-home",
    variant: "elder",
  },
  {
    slug: "icu-care-at-home",
    name: "ICU Care at Home",
    category: "Advanced home care",
    description:
      "Discuss hospital-level care needs at home with our team. Services are arranged only after clinical assessment and availability review.",
    features: ["Care needs assessment", "Nursing coordination", "Family updates"],
    image: "/services/icu-care-at-home.jpg",
    alt: "Nurse monitoring a patient in a home ICU setup with equipment",
    // TODO: Replace image. Current shows nurse in hospital without a patient.
    // Required: Nurse monitoring patient in home ICU setup with equipment.
    scene: "clinical",
    variant: "clinical",
  },
  {
    slug: "ecg-service",
    name: "ECG Service",
    category: "Diagnostic support",
    description:
      "Ask our team about arranging an ECG at home and coordinating the next step with your clinician.",
    features: ["Home service request", "Test coordination", "Result follow-up guidance"],
    image: "/services/ecg-service.jpg",
    alt: "Nurse attaching ECG electrodes to a patient's chest",
    // TODO: Replace image. Current shows doctor with stethoscope, not ECG machine.
    // Required: Nurse attaching ECG electrodes with ECG equipment visible.
    scene: "clinical",
    variant: "standard",
  },
  {
    slug: "lab-test-at-home",
    name: "Lab Test at Home",
    category: "Diagnostic support",
    description:
      "Arrange a home sample collection request for available laboratory tests, subject to location and schedule.",
    features: ["Collection coordination", "Convenient home visit", "Test-specific scheduling"],
    image: "/services/lab-test-at-home.jpg",
    alt: "Nurse collecting a blood sample from a patient at home",
    // TODO: Replace image. Current shows laboratory, not home sample collection.
    // Required: Nurse collecting blood sample from patient at home.
    scene: "carekit",
    variant: "standard",
  },
  {
    slug: "bed-sore-dressing",
    name: "Bed Sore Dressing",
    category: "Wound care",
    description:
      "Request nursing support for bed sore dressing and skin care, planned with attention to comfort and the patient’s care instructions.",
    features: ["Dressing support", "Comfort-focused care", "Family guidance"],
    image: "/services/bed-sore-dressing.jpg",
    alt: "Nurse dressing a pressure sore on a bedridden patient's skin",
    // TODO: Replace image. Current shows old photo without wound dressing.
    // Required: Nurse carefully dressing a pressure sore on bedridden patient's skin.
    scene: "bandage",
    variant: "standard",
  },
  {
    slug: "diabetic-wound-dressing",
    name: "Diabetic Wound Dressing",
    category: "Wound care",
    description:
      "Arrange wound dressing support at home and discuss the patient’s care instructions with the nursing team.",
    features: ["Wound dressing support", "Hygiene and comfort", "Follow-up coordination"],
    image: "/services/diabetic-wound-dressing.jpg",
    alt: "Nurse performing diabetic foot wound dressing with sterile supplies",
    // TODO: Replace image. Current shows a building, not diabetic wound care.
    // Required: Nurse performing diabetic foot wound dressing using sterile supplies.
    scene: "bandage",
    variant: "standard",
  },
  {
    slug: "catheterization",
    name: "Catheterization",
    category: "Clinical nursing",
    description:
      "Contact our team to discuss catheter care needs and arrange appropriate nursing support at home.",
    features: ["Care needs discussion", "Nursing coordination", "Hygiene guidance"],
    image: "/services/catheterization.jpg",
    alt: "Nurse providing catheter care to a patient",
    // TODO: Replace image. Current shows catheter tube alone without patient or nurse.
    // Required: Nurse providing appropriate catheter care to a patient.
    scene: "clinical",
    variant: "standard",
  },
  {
    slug: "nebulization",
    name: "Nebulization",
    category: "Breathing support",
    description:
      "Ask about arranging nebulization support at home in line with the patient’s clinician-provided instructions.",
    features: ["Equipment use guidance", "Comfortable setup", "Care team coordination"],
    image: "/services/nebulization.jpg",
    alt: "Patient receiving nebulization through a mask with nurse assisting",
    // TODO: Improve image. Current shows nebulizer equipment without patient.
    // Required: Patient receiving nebulization through a mask while nurse assists.
    scene: "clinical",
    variant: "standard",
  },
  {
    slug: "ambulance",
    name: "24/7 Ambulance",
    category: "Urgent transport coordination",
    description:
      "Call our team to ask about ambulance availability and urgent patient transport coordination. Availability depends on location and response conditions.",
    features: ["Transport enquiry", "Location coordination", "Family communication"],
    image: "/services/ambulance.jpg",
    alt: "Ambulance vehicle for urgent patient transport",
    // KEEP - correct subject (ambulance vehicle).
    scene: "ambulance",
    variant: "standard",
  },
];

export const additionalServices: Service[] = additionalRaw.map((s) => ({
  slug: s.slug,
  name: s.name,
  title: s.name,
  category: s.category,
  summary: s.description,
  description: s.description,
  features: s.features,
  image: s.image,
  alt: s.alt,
  path: `/care/${s.slug}`,
  variant: s.variant,
  scene: s.scene,
  group: "additional",
}));

/** All 23 services, core first, then additional (matches the old site order). */
export const services: Service[] = [...coreServices, ...additionalServices];

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function getRelated(service: Service, count = 3): Service[] {
  const sameGroup = services.filter(
    (s) => s.slug !== service.slug && s.variant === service.variant,
  );
  const rest = services.filter(
    (s) => s.slug !== service.slug && s.variant !== service.variant,
  );
  return [...sameGroup, ...rest].slice(0, count);
}

/** Map for the 11 SEO landing routes (path segment -> core slug). */
export const annaNagarRoutes: Record<string, string> = {
  injectionAndInfusionServicesInAnnaNagar: "injection",
  dressingCareServicesInAnnaNagar: "dressing",
  homeNursingServicesInAnnaNagar: "nursing",
  elderCareServicesInAnnaNagar: "elder",
  patientHomeCareServicesInAnnaNagar: "patient",
  tracheostomyNursingCareServicesInAnnaNagar: "tracheostomy",
  rylesTubeFeedingServicesInAnnaNagar: "ryles",
  bedriddenPatientServicesInAnnaNagar: "bedridden",
  physiotherapyServicesInAnnaNagar: "physio",
  elderHomeCareServicesInAnnaNagar: "elderHome",
  hospitalVisitAssistantServicesInAnnaNagar: "hospital",
};

/** Areas served on every SEO landing page (verbatim per brief). */
export const annaNagarAreas = [
  "Anna Nagar",
  "Arumbakkam",
  "Koyambedu",
  "Vadapalani",
];
