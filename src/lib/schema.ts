import { z } from "zod";

export const CONCEPT_ID_REGEX = /^(devops|ai-ml)\/[a-z0-9-]+\/[a-z0-9-]+$/;

export const conceptIdSchema = z
  .string()
  .regex(
    CONCEPT_ID_REGEX,
    'Concept ID must follow the format "niche/domain/slug" (lowercase letters, numbers, hyphens)'
  );

export const crossLinkSchema = z.object({
  id: conceptIdSchema,
  note: z
    .string()
    .trim()
    .min(5, "crossLinks note must be a concise one-line explanation")
    .max(200, "crossLinks note must stay concise (<= 200 chars)"),
});

export const conceptFrontmatterSchema = z.object({
  title: z.string().trim().min(1, "title is required"),
  niche: z.enum(["devops", "ai-ml"]),
  domain: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "domain must be a lowercase slug"),
  order: z.number().int().positive("order must be a positive integer"),
  level: z.enum(["beginner", "intermediate"]),
  summary: z
    .string()
    .trim()
    .min(5, "summary must be a one-line description")
    .max(220, "summary should stay a single short line (<= 220 chars)"),
  prerequisites: z.array(conceptIdSchema).default([]),
  related: z.array(conceptIdSchema).default([]),
  crossLinks: z.array(crossLinkSchema).default([]),
});

export const domainMetaSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "domain slug must be lowercase alphanumeric/hyphens"),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  order: z.number().int().positive(),
  icon: z.string().trim().min(1),
});

export const nicheMetaSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  domains: z.array(domainMetaSchema).min(1),
});

export type ConceptFrontmatter = z.infer<typeof conceptFrontmatterSchema>;
export type CrossLink = z.infer<typeof crossLinkSchema>;
export type DomainMeta = z.infer<typeof domainMetaSchema>;
export type NicheMeta = z.infer<typeof nicheMetaSchema>;

export const REQUIRED_CONCEPT_SECTIONS = [
  "## What it is",
  "## Why it exists",
  "## Big picture",
  "## Example",
  "## Quick check",
] as const;
