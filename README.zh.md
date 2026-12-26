# s3-browser

   [English](./README.md) | 简体中文

## 截图预览

![](./assets/screenshot.png)

## 技术栈

- 框架: [Astro](https://astro.build/)
- 平台: [Cloudflare Workers](https://workers.cloudflare.com/)
- 开发工具: [Deno](https://deno.com/)
- S3 客户端: [S3mini](https://github.com/good-lly/s3mini/)
- 类型安全: [TypeScript](https://www.typescriptlang.org/)

## 使用方法

### 本地开发

1. 克隆仓库
   ```bash
   git clone https://github.com/CAB233/s3-browser.git
   cd s3-browser
   ```

2. 安装依赖
   ```bash
   deno install
   ```

3. 配置环境变量与 Worker 配置
   ```bash
   cp .dev.vars.example .dev.vars
   cp cloudflare.config.ts.example cloudflare.config.ts
   ```

   在 `.dev.vars` 中填写你的 S3 凭据。`cloudflare.config.ts` 要求
   `compatibilityDate` 为 `2026-08-04` 或更晚日期，并通过 `worker.env` 中的
   `bindings.secret()` 声明所需密钥，以确保本地 `.dev.vars` 和 Cloudflare
   Workers 密钥在运行时可用。

4. 运行应用
   ```bash
   deno task dev
   ```

   使用 `deno task check` 检查类型，`deno task build` 检查类型并构建，
   `deno task preview` 通过 `astro preview` 在本地构建并预览生产 Worker。

### 部署到 Cloudflare Workers

1. 配置 Cloudflare Workers 配置文件
   ```bash
   cp cloudflare.config.ts.example cloudflare.config.ts
   ```

   更新 `worker.name`、`worker.compatibilityDate`（`>= 2026-08-04`）、可选的
   路由/触发器以及 `worker.env` 中的 `bindings.secret()` 声明（同时用于本地
   `.dev.vars` 和已部署的 Workers 密钥）。

2. 登录 Cloudflare（仅首次需要）
   ```bash
   deno run -A npm:cf auth login
   ```

3. 配置密钥

   在部署之前，请确保已在 Cloudflare 控制面板或通过 `cf` CLI 设置了所需的
   密钥环境变量（将 `<WORKER_NAME>` 替换为 `cloudflare.config.ts` 中的
   `worker.name`）：
   ```bash
   deno run -A npm:cf workers secrets update BUCKET_ENDPOINT --worker <WORKER_NAME>
   deno run -A npm:cf workers secrets update BUCKET_REGION --worker <WORKER_NAME>
   deno run -A npm:cf workers secrets update BUCKET_ACCESS_KEY_ID --worker <WORKER_NAME>
   deno run -A npm:cf workers secrets update BUCKET_SECRET_ACCESS_KEY --worker <WORKER_NAME>
   deno run -A npm:cf workers secrets update BUCKET_DOWNLOAD_URL --worker <WORKER_NAME>
   ```

4. 构建并部署
   ```bash
   deno task deploy
   ```

   `deno task deploy` 会运行 `deno task build`，并通过 `cf deploy --prebuilt`
   部署预构建产物。

## 环境变量

| 名称 | 描述 | 必填 | 默认值 |
|------|-------------|----------|---------|
| `BUCKET_ENDPOINT` | 存储桶端点。 | 是 | - |
| `BUCKET_REGION` | 存储桶区域。 | 是 | - |
| `BUCKET_ACCESS_KEY_ID` | 存储桶访问密钥 ID。 | 是 | - |
| `BUCKET_SECRET_ACCESS_KEY` | 存储桶机密访问密钥。 | 是 | - |
| `BUCKET_DOWNLOAD_URL` | 用于下载对象的公开访问 URL。 | 是 | - |
| `CACHE_BYPASS_PREFIXES` | 绕过目录列表缓存的路径，用逗号分隔。 | 否 | 空 |
| `DISABLE_SE_INDEX` | 设置为 `true` 以禁用搜索引擎索引。 | 否 | `true` |

### 绕过缓存

每个路径覆盖该目录及其子目录。路径首尾的斜杠可省略，两侧空白会自动去除。
设置为 `/` 可让所有目录绕过缓存。留空时沿用默认策略：30 秒有效期，加上
60 秒后台刷新期。

在 `.dev.vars` 中设置 `CACHE_BYPASS_PREFIXES`（本地测试时需在
`cloudflare.config.ts` 的 `worker.env` 中使用 `bindings.secret()` 声明）：

```dotenv
CACHE_BYPASS_PREFIXES=/live/,/updates/
```

或通过 `cf` CLI 设置：

```bash
deno run -A npm:cf workers secrets update CACHE_BYPASS_PREFIXES --worker <WORKER_NAME>
```

## 许可证

MIT

## 致谢

- [CaddyServer](https://github.com/caddyserver) 的 [html 模板](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/fileserver/browse.html) 设计。
- Fork 自 [rafiibrahim8/bucketlist](https://github.com/rafiibrahim8/bucketlist)。
