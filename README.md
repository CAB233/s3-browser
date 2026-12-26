# s3-browser

   English | [简体中文](./README.zh.md)

## Screenshot

![](./assets/screenshot.png)

## Tech Stack

- Framework: [Astro](https://astro.build/)
- Platform: [Cloudflare Workers](https://workers.cloudflare.com/)
- Tooling: [Deno](https://deno.com/)
- S3 Client: [S3mini](https://github.com/good-lly/s3mini/)
- Type Safety: [TypeScript](https://www.typescriptlang.org/)

## Usage

### Local Development

1. Clone the repository
   ```bash
   git clone https://github.com/CAB233/s3-browser.git
   cd s3-browser
   ```

2. Install dependencies
   ```bash
   deno install
   ```

3. Configure environment variables and Worker configuration
   ```bash
   cp .dev.vars.example .dev.vars
   cp cloudflare.config.ts.example cloudflare.config.ts
   ```

   Edit `.dev.vars` with your S3 credentials. `cloudflare.config.ts` requires
   `compatibilityDate` to be `2026-08-04` or later and declares required secrets
   via `bindings.secret()` in `worker.env` so local `.dev.vars` values and
   Cloudflare Workers secrets are available at runtime.

4. Run the application
   ```bash
   deno task dev
   ```

   Use `deno task check` for type checking, `deno task build` to check types and
   build, and `deno task preview` to build and preview the production Worker
   locally via `astro preview`.

### Deploy to Cloudflare Workers

1. Configure Cloudflare Workers configuration file
   ```bash
   cp cloudflare.config.ts.example cloudflare.config.ts
   ```

   Update `worker.name`, `worker.compatibilityDate` (`>= 2026-08-04`), optional
   routes/triggers, and `bindings.secret()` declarations in `worker.env` (used
   for both local `.dev.vars` and deployed Workers secrets).

2. Authenticate with Cloudflare (first time only)
   ```bash
   deno run -A npm:cf auth login
   ```

3. Configure Secrets

   Before deploying, ensure you have set the required secret environment
   variables in your Cloudflare dashboard or via the `cf` CLI (replace
   `<WORKER_NAME>` with `worker.name` from `cloudflare.config.ts`):
   ```bash
   deno run -A npm:cf workers secrets update BUCKET_ENDPOINT --worker <WORKER_NAME>
   deno run -A npm:cf workers secrets update BUCKET_REGION --worker <WORKER_NAME>
   deno run -A npm:cf workers secrets update BUCKET_ACCESS_KEY_ID --worker <WORKER_NAME>
   deno run -A npm:cf workers secrets update BUCKET_SECRET_ACCESS_KEY --worker <WORKER_NAME>
   deno run -A npm:cf workers secrets update BUCKET_DOWNLOAD_URL --worker <WORKER_NAME>
   ```

4. Build and Deploy
   ```bash
   deno task deploy
   ```

   `deno task deploy` runs `deno task build` and deploys the prebuilt output
   with `cf deploy --prebuilt`.

## Environment Variables

| Name | Description | Required | Default |
|------|-------------|----------|---------|
| `BUCKET_ENDPOINT` | The endpoint of the bucket. | Yes | - |
| `BUCKET_REGION` | The region of the bucket. | Yes | - |
| `BUCKET_ACCESS_KEY_ID` | The access key ID of the bucket. | Yes | - |
| `BUCKET_SECRET_ACCESS_KEY` | The secret access key of the bucket. | Yes | - |
| `BUCKET_DOWNLOAD_URL` | A publicly accessible URL to download objects. | Yes | - |
| `CACHE_BYPASS_PREFIXES` | Comma-separated directory paths that bypass listing caches. | No | Empty |
| `DISABLE_SE_INDEX` | Set to `true` to disable search engine indexing. | No | `true` |

### Cache Bypass

Each path covers the directory and its descendants. Leading and trailing slashes
are optional, and surrounding whitespace is trimmed. Set `/` to bypass caching
for all directories. An empty value keeps the default policy: 30 seconds of
freshness and another 60 seconds of stale content while refreshing in the
background.

Set `CACHE_BYPASS_PREFIXES` in `.dev.vars` (and declare it with
`bindings.secret()` in `cloudflare.config.ts` `worker.env` when testing
locally):

```dotenv
CACHE_BYPASS_PREFIXES=/live/,/updates/
```

Or set it via the `cf` CLI:

```bash
deno run -A npm:cf workers secrets update CACHE_BYPASS_PREFIXES --worker <WORKER_NAME>
```

## License

MIT

## Acknowledgements

- [CaddyServer](https://github.com/caddyserver) for their [html template](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/fileserver/browse.html) design.
- Forked from [rafiibrahim8/bucketlist](https://github.com/rafiibrahim8/bucketlist).
