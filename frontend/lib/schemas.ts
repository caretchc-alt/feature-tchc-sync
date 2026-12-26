import { z } from "zod";

/** Indian mobile: optional +91 / 0 prefix, then 10 digits starting 6–9. */
export const indianPhone = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .regex(
    /^(\+91[\s-]?|0)?[6-9]\d{9}$/,
    "Enter a valid Indian mobile number",
  );

export const nameField = z
  .string()
  .trim()
  .min(2, "Please enter your full name")
  .max(120);

export const messageField = z
  .string()
  .trim()
  .min(10, "Please add a short note (at least 10 characters)")
  .max(2000);

export const emailField = z
  .string()
  .trim()
  .email("Enter a valid email address")
  .or(z.literal(""))
  .optional();

export const appointmentSchema = z.object({
  name: nameField,
  phone: indianPhone,
  email: emailField,
  service: z.string().optional(),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
  message: messageField,
  consent: z
    .boolean()
    .refine((v) => v === true, "Please confirm so we can call you back"),
});

export type AppointmentValues = z.infer<typeof appointmentSchema>;

export const contactSchema = z.object({
  name: nameField,
  phone: indianPhone,
  email: emailField,
  message: messageField,
});

export type ContactValues = z.infer<typeof contactSchema>;

export const callbackSchema = z.object({
  name: nameField,
  phone: indianPhone,
  service: z.string().optional(),
  preferredTime: z.string().optional(),
});

export type CallbackValues = z.infer<typeof callbackSchema>;
