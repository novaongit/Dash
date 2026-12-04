# Dash Content Guide

Every concept in **Dash** lives as a standalone `.mdx` file under `/content/{niche}/{domain}/{concept-slug}.mdx`. This guide documents the file structure, frontmatter rules, required template sections, and writing style.

---

## 1. Folder Layout

```text
content/
├── CONTENT_GUIDE.md
└── {niche}/
    ├── meta.json
    └── {domain}/
        └── {concept-slug}.mdx
```

- `{niche}` must match an active niche slug (`devops` or `ai-ml`).
- `{domain}` must match a domain `slug` declared in `/content/{niche}/meta.json`.
- `{concept-slug}` must use lowercase letters, numbers, and hyphens (`a-z`, `0-9`, `-`).
- A concept's canonical ID is `{niche}/{domain}/{concept-slug}`.

---

## 2. Niche `meta.json` Schema

Each niche folder contains a `meta.json` file:

```json
{
  "title": "DevOps",
  "description": "Short beginner-friendly overview of the niche.",
  "domains": [
    {
      "slug": "fundamentals",
      "title": "Fundamentals",
      "description": "Core habits and concepts before you touch servers.",
      "order": 1,
      "icon": "compass"
    }
  ]
}
```

Supported domain icons: `compass`, `cloud`, `box`, `workflow`, `activity`, `sparkles`, `database`, `brain`, `rocket`, `layers`.

---

## 3. Concept Frontmatter Schema

Every `.mdx` file must begin with YAML frontmatter validated at build time with Zod:

```yaml
---
title: Docker
niche: devops
domain: containers
order: 2
level: beginner
summary: Package an app and everything it needs into one portable container.
prerequisites:
  - devops/containers/containers
related:
  - devops/containers/kubernetes-basics
crossLinks:
  - id: ai-ml/mlops/model-serving
    note: ML teams use Docker containers to ship trained models with exact Python libraries.
---
```

### Field rules

- `title`: Human-readable concept title.
- `niche`: `"devops"` or `"ai-ml"`, matching the parent folder.
- `domain`: Domain slug, matching the parent folder.
- `order`: Positive integer (`1, 2, 3...`), unique within the domain.
- `level`: `"beginner"` or `"intermediate"`.
- `summary`: One plain-language sentence (5–220 characters).
- `prerequisites`: Array of concept IDs (`"niche/domain/slug"`). Must point to existing concepts.
- `related`: Array of concept IDs in the **same niche**. Must point to existing concepts.
- `crossLinks`: Array of `{ id, note }` objects connecting this concept to other domains or niches. Every `id` must exist, and `note` is a single sentence explaining the connection.

The build (`npm run build`) and `npm run validate:content` fail automatically if any frontmatter field is invalid or any referenced concept ID does not exist.

---

## 4. Required Concept Template

Every concept `.mdx` body must include **these exact five `##` headings in order**:

```markdown
## What it is
2–3 plain-language sentences explaining the idea from scratch.

## Why it exists
The real problem people ran into before this existed.

## Big picture
Where it fits in the niche, accompanied by a small Mermaid diagram:

```mermaid
flowchart LR
  A[Code] --> B[Container] --> C[Production]
```

## Example
One concrete real-world example, with a short code or command snippet when helpful.

## Quick check
2–3 short questions with answers hidden inside collapsible `<details>` blocks:

<details>
<summary>Question 1?</summary>

Short, clear answer.

</details>
```

Note on `<details>`: leave a blank line before and after the answer text inside `<details>` so MDX parses Markdown formatting inside the collapsible smoothly.

---

## 5. Beginner Writing Rules

1. **Write for a total beginner.** Assume curiosity, not prior experience.
2. **No unexplained jargon.** If you introduce a technical term, explain it in plain words on the spot.
3. **Link dependencies naturally.** If explaining a term requires another concept in Dash, link to it using its path (for example, `[containers](/devops/containers/containers)`).
4. **Keep sentences short.** Aim for 1–3 sentences per paragraph so pages feel calm and easy to scan.
5. **Keep Mermaid diagrams small.** Prefer 3–6 nodes in a simple `flowchart LR` or `flowchart TD` so beginners can grasp the flow in seconds.
