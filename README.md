# Dash

A calm, beginner-friendly learning website where you pick a niche, follow its domains in order, and learn core technical concepts in plain language—complete with cross-niche connections showing how ideas relate across fields.

## Features

- **Structured learning map**: Niche → Domain → Concept with ordered lessons, prerequisites, and previous/next navigation.
- **Cross-domain & cross-niche links**: Every concept highlights how it connects to ideas in other domains and niches (for example, Docker in DevOps ↔ Model Serving in AI/ML).
- **MDX content with zero database**: One `.mdx` file per concept in `/content`, validated at build time with Zod.
- **Interactive Mermaid diagrams & collapsible quick checks**: Visual flows rendered client-side and self-check questions tucked under accessible collapsibles.
- **Client-side search (`Ctrl+K` / `Cmd+K` & `/search`)**: Powered by a build-time Fuse.js index with niche filtering.
- **No-login progress tracking**: Completed lessons and "Continue where you left off" are saved automatically in `localStorage`.
- **Light & dark mode**: Defaults to system preference with a persistent toggle.

---

## Run Locally

### Prerequisites

- Node.js 20+ (tested on Node 22)
- npm 10+

### Setup & Commands

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Useful scripts:

- `npm run dev` — Start the local Next.js development server.
- `npm run validate:content` — Validate all `meta.json` files, `.mdx` frontmatter, required headings, and cross-concept links with Zod.
- `npm run build` — Validate content, build static routes (`generateStaticParams`), sitemap, and search index.
- `npm run start` — Serve the production build locally.
- `npm run lint` — Run ESLint checks.

---

## How to Add a New Concept

1. Pick an existing niche and domain folder under `/content/{niche}/{domain}/`.
2. Create a new lowercase slug file, e.g. `content/devops/containers/helm-basics.mdx`.
3. Add valid YAML frontmatter (refer to [`content/CONTENT_GUIDE.md`](content/CONTENT_GUIDE.md) for full rules):

   ```yaml
   ---
   title: Helm Basics
   niche: devops
   domain: containers
   order: 4
   level: intermediate
   summary: Package and reuse complex Kubernetes configurations as versioned charts.
   prerequisites:
     - devops/containers/kubernetes-basics
   related:
     - devops/containers/docker
   crossLinks:
     - id: ai-ml/mlops/model-serving
       note: ML teams use Helm charts to deploy repeatable model-serving stacks onto Kubernetes.
   ---
   ```

4. Write the five required sections in order:
   - `## What it is`
   - `## Why it exists`
   - `## Big picture`
   - `## Example`
   - `## Quick check`
5. Run `npm run validate:content` (or `npm run build`) to confirm all frontmatter fields, section headings, and referenced concept IDs are valid.

---

## How to Add a New Niche

1. **Create the content folder**: Add `/content/{new-niche}/meta.json` with `title`, `description`, and `domains` (`slug`, `title`, `description`, `order`, `icon`), plus at least one domain subfolder containing `.mdx` concept files.
2. **Register the niche theme** in `src/lib/niches.ts`:
   - Add the new slug to `ActiveNicheSlug` and `ACTIVE_NICHE_THEMES` (with its accent color and badge/border/progress classes).
   - Remove it from `COMING_SOON_NICHES` if it was previously listed there.
   - Update `isActiveNiche` to include the new slug.
3. **Update Zod schemas & content loader**:
   - Add the new slug to `CONCEPT_ID_REGEX` and `conceptFrontmatterSchema` (`niche` enum) in `src/lib/schema.ts`.
   - Add the slug to `ACTIVE_NICHES` in `src/lib/content.ts` and `getNicheBySlug`.
4. **Update search filters** (optional): Add the new niche pill option in `src/components/SearchProvider.tsx` and `src/components/SearchResultsClient.tsx`.
5. Run `npm run build` to verify static generation and cross-link validation.

---

## Deploy to Vercel

Dash uses pure static/build-time MDX loading with zero external databases or environment variables required.

1. Push your repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the default Next.js build settings (`npm run build`, output `.next`).
4. (Optional) Set `NEXT_PUBLIC_SITE_URL` in Vercel Environment Variables to your production domain so `sitemap.xml` and `robots.txt` emit your canonical URL.
5. Click **Deploy**.
