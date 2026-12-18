import { z } from "zod";

export const inquirySchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(100),
  organisation: z.string().trim().max(200).default(""),
  email: z.email("Enter a valid email address.").max(255),
  telephone: z.string().trim().min(7, "Enter a telephone number.").max(30),
  subject: z.string().trim().min(2, "Enter the subject of your enquiry.").max(200),
  service_required: z.string().min(2, "Choose a service.").max(100),
  details: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters about your project.")
    .max(3000),
});

export const isPublished = (item: { published: boolean }) => item.published === true;
export const onlyPublished = <T extends { is_published: boolean }>(rows: T[]) =>
  rows.filter((row) => row.is_published === true);
export const CAROUSEL_INTERVAL = 5000;
