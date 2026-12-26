# AGENTS.md

## 1. Project Overview

This is an **Astro 7 + Deno 2** project that lists S3-compatible bucket contents as a web index. It runs on **Cloudflare Workers** using the `@astrojs/cloudflare` v15 adapter (with the Cloudflare `cf` CLI) in server output mode.

## 2. Build Commands

### Core Commands

```bash
# Install dependencies (Deno manages dependencies via deno.json imports)
deno install

# Local development server
deno task dev

# Build with TypeScript check (emits .cloudflare/output/v1/)
deno task build

# Deploy to Cloudflare Workers (builds then runs cf deploy --prebuilt)
deno task deploy
```

### Development Variations

```bash
# Preview the production Worker (builds and runs astro preview serving .cloudflare/output/v1/)
deno task preview
```

### Environment Setup

1. Copy `.dev.vars.example` to `.dev.vars`
2. Fill in S3 credentials and configuration
3. Copy `cloudflare.config.ts.example` to `cloudflare.config.ts` (required for both Cloudflare deployment and local `workerd` `.dev.vars` secret bindings; ensure `compatibilityDate` is `2026-08-04` or later and secrets are declared via `bindings.secret()` in `worker.env`)

### Secrets Management

```bash
# Authenticate with Cloudflare (first time only)
deno run -A npm:cf auth login

# Set secrets for Cloudflare Workers
deno run -A npm:cf workers secrets update BUCKET_ENDPOINT --worker <WORKER_NAME>
deno run -A npm:cf workers secrets update BUCKET_REGION --worker <WORKER_NAME>
deno run -A npm:cf workers secrets update BUCKET_ACCESS_KEY_ID --worker <WORKER_NAME>
deno run -A npm:cf workers secrets update BUCKET_SECRET_ACCESS_KEY --worker <WORKER_NAME>
deno run -A npm:cf workers secrets update BUCKET_DOWNLOAD_URL --worker <WORKER_NAME>
```

## 3. Code Style Guidelines

### Language & TypeScript

- **Language**: TypeScript with Astro components (`.astro` files)
- **Type Checking**: Run via `deno task build` (includes `astro check`)
- **TypeScript config**: `tsconfig.json` extends `astro/tsconfigs/strict` for Astro type checking; `deno.json` manages dependencies and tasks
- Keep TypeScript on version 6 for compatibility with `astro check`
- Use explicit type annotations for function parameters and return types
- Use `interface` for object types, `type` for unions and primitives
- Define exported types in dedicated files or at the top of relevant files

```typescript
// Example: Union type pattern used in this project
export type Entry =
  | {
      type: 'directory';
      name: string;
      anchor: string;
      lastModified?: Date;
      size?: number;
      humanReadableSize?: string;
    }
  | {
      type: 'file';
      name: string;
      anchor: string;
      fullPath: string;
      lastModified: Date;
      size: number;
      humanReadableSize: string;
      extension: string;
    };
```

### Formatting

- **Formatter**: Deno's built-in `deno fmt`
- **Indentation**: 2 spaces
- **Line Width**: 80 characters
- **Quotes**: Single quotes (`'`)
- **Semicolons**: Required
- **Tabs**: Disabled (use spaces)
- **Trailing Commas**: Allowed

```bash
# Format all code
deno fmt
```

### Imports

- **Style**: Named imports preferred
- **Import extensions**: Include `.ts` extension for relative imports
- **Sort order**: Group imports logically (stdlib → external → relative)
- **Type imports**: Use `import type` for type-only imports

```typescript
import { S3mini } from 's3mini';
import { strip } from './utils.ts';
import type { Entry, FSListing } from './s3.ts';
```

### Naming Conventions

| Construct | Convention | Example |
|-----------|------------|---------|
| Variables | camelCase | `bucketName`, `s3Client` |
| Constants | SCREAMING_SNAKE_CASE | `BUCKET_ENDPOINT` |
| Functions | camelCase | `listBucket`, `parseViewParams` |
| Types | PascalCase | `Entry`, `FSListing`, `ViewParams` |
| Files | kebab-case | `breadcrumb.ts`, `index-page.astro` |
| Components | PascalCase (Astro) | `IndexPage.astro`, `FourOhFour.astro` |

### Error Handling

- Use `try/catch` blocks for async operations
- Log errors with `console.error()` before rethrowing
- Let errors propagate to the framework level when appropriate
- Handle edge cases with explicit checks and early returns

```typescript
try {
  const response = await client.listObjectsPaged(bucketName, token);
  if (response?.objects) {
    allObjects.push(...response.objects);
  }
  token = response?.nextContinuationToken;
} catch (e) {
  console.error('Error listing objects:', e);
  throw e;
}
```

### Astro Components

- **Frontmatter**: Place imports at the top, type definitions after imports
- **Props interface**: Define in the component file, export if reused
- **Client scripts**: Use `<script is:inline>` for client-side JS
- **Template logic**: Use ternary operators for conditional rendering
- **Global styles**: Place in `<style is:global>` in Layout.astro

```astro
---
import type { BreadcrumbEntry } from '../functions/breadcrumb';

interface Props {
  breadCrums: BreadcrumbEntry[];
  requestPath: string;
}

const { breadCrums, requestPath } = Astro.props;
---

<header>
  {breadCrums.map((crumb) => (
    <a href={crumb.path}>{crumb.name}</a>
  ))}
</header>
```

### Environment Variables

- Use Astro's `astro:env` API for type-safe environment variables
- Define schema in `astro.config.ts` using `envField`
- Import from `astro:env/server` for server-side access
- Public variables: `context: 'server', access: 'public'`
- Secret variables: `context: 'server', access: 'secret'`

### Linting

```bash
# Run Deno linter
deno lint
```

Linting is configured in `deno.json` to include `src/` and exclude build output directories (`dist/`, `.cloudflare/`).

### CSS Styling

- Use CSS variables for theming (see Layout.astro for dark mode)
- Scoped styles in Astro components (default behavior)
- Global styles in Layout.astro with `<style is:global>`
- Responsive design with media queries (max-width: 600px breakpoint)

## 4. Project Structure

```
/home/lihua/projects/s3-browser
├── src/
│   ├── components/      # Astro UI components
│   │   ├── IndexPage.astro    # Main listing component
│   │   ├── FourOhFour.astro   # 404 page
│   │   └── Icon.astro         # Icon helper
│   ├── functions/       # Business logic (TypeScript)
│   │   ├── s3.ts              # S3 listing and entry types
│   │   ├── sort.ts            # Sorting and view parameters
│   │   ├── breadcrumb.ts      # Breadcrumb generation
│   │   ├── cache.ts           # Directory cache bypass matching
│   │   ├── utils.ts           # Utility functions
│   │   ├── env.ts             # Environment variable exports
│   │   └── icon.ts            # Icon helper functions
│   ├── layouts/         # Astro layouts
│   │   └── Layout.astro       # Main HTML layout with global styles
│   ├── middleware/      # Astro middleware
│   │   └── index.ts           # Redirect/trailing slash handling
│   └── pages/           # Astro pages (file-based routing)
│       └── [...index].astro   # Catch-all route for bucket paths
├── public/                       # Static assets
├── .cloudflare/                  # Generated build output (.cloudflare/output/v1/) & types (gitignored)
├── astro.config.ts               # Astro configuration (@astrojs/cloudflare v15)
├── cloudflare.config.ts          # Cloudflare Workers configuration (gitignored)
├── cloudflare.config.ts.example  # Cloudflare Workers configuration template
├── deno.json                     # Deno configuration and tasks
└── tsconfig.json                 # Astro type-checking configuration
```

### Key Patterns

- **Pages**: `[...index].astro` catches all paths for bucket listing
- **Components**: Pure UI components in `components/`
- **Logic**: Business logic separated into `functions/` directory
- **S3 Operations**: Centralized in `functions/s3.ts` with `Entry` and `FSListing` types
- **Middleware**: Handles trailing slashes and proxying non-bucket requests

## 5. Environment & Secrets

### Environment Variables

| Variable | Description | Context | Access |
|----------|-------------|---------|--------|
| `BUCKET_ENDPOINT` | S3 endpoint URL | server | secret |
| `BUCKET_REGION` | S3 region | server | secret |
| `BUCKET_ACCESS_KEY_ID` | AWS access key | server | secret |
| `BUCKET_SECRET_ACCESS_KEY` | AWS secret key | server | secret |
| `BUCKET_DOWNLOAD_URL` | Public download base URL | server | secret |
| `CACHE_BYPASS_PREFIXES` | Optional comma-separated cache bypass directories | server | secret |
| `DISABLE_SE_INDEX` | Disable search engines | server | public |

`CACHE_BYPASS_PREFIXES` uses server-secret access for runtime retrieval and defaults
to an empty string. Each path matches a directory and its descendants.

### Configuration Files

- **`.dev.vars`**: Local development secrets (gitignored; keys must be declared via `bindings.secret()` in `cloudflare.config.ts` `worker.env` to be exposed to local `workerd`)
- **`cloudflare.config.ts`**: Cloudflare Workers deployment & runtime config (gitignored, copy from `cloudflare.config.ts.example`; requires `compatibilityDate >= '2026-08-04'` and `bindings.secret()` in `worker.env`)
- **`cloudflare.config.ts.example`**: Tracked template for Cloudflare Workers configuration
- **`astro.config.ts`**: Defines env schema for type safety and `@astrojs/cloudflare` v15 adapter

### Cloudflare Secrets

Authenticate once and set secrets via the Cloudflare `cf` CLI:
```bash
deno run -A npm:cf auth login
deno run -A npm:cf workers secrets update <VARIABLE_NAME> --worker <WORKER_NAME>
```

### README Maintenance

- This project maintains both English (`README.md`) and Chinese (`README.zh.md`) versions
- **When modifying either README, you must synchronize both files**
- Keep the same structure and headings in both versions
- Translate content while preserving the meaning

---

**Last Updated**: 2026-12-26
