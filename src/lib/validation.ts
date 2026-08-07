import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : undefined));

const optionalDate = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? new Date(v) : undefined));

export const communitySchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  addressLine1: optionalString,
  city: optionalString,
  state: optionalString,
  zip: optionalString,
  units: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? Number(v) : undefined)),
  managementCompany: optionalString,
  boardContactName: optionalString,
  boardContactEmail: optionalString,
  boardContactPhone: optionalString,
  notes: optionalString,
});

export const complianceSchema = z.object({
  communityId: z.string().min(1, "Community is required"),
  title: z.string().trim().min(1, "Title is required"),
  description: optionalString,
  unitAddress: optionalString,
  category: z.string().trim().min(1).default("general"),
  status: z.string().trim().min(1).default("open"),
  priority: z.string().trim().min(1).default("medium"),
  dueDate: optionalDate,
});

export const eventSchema = z.object({
  communityId: z.string().min(1, "Community is required"),
  title: z.string().trim().min(1, "Title is required"),
  type: z.string().trim().min(1).default("other"),
  dueDate: z.string().trim().min(1, "Due date is required"),
  recurrence: z.string().trim().min(1).default("none"),
  vendorName: optionalString,
  status: z.string().trim().min(1).default("upcoming"),
  notes: optionalString,
});
