---
title: CLI 兼容层
sidebar_position: 4
description: ClawHub CLI 协议兼容层
---

# CLI 兼容层

VitalSkillhub 提供 ClawHub CLI 协议兼容层。推荐接入口径是：使用最终公开站点基址，并在单次命令中显式指定 registry。

```text
https://skillhub.example.com
```

不要把 `3000`、`8080`、`80` 写成 agent 固定接入前提。真实部署可能经过 `80`、`443`、`8443`、Ingress、反向代理或 Docker 端口映射。

## 推荐：单次命令显式指定站点

先检查站点发现端点：

```bash
curl https://skillhub.example.com/.well-known/clawhub.json
```

公开搜索和安装：

```bash
npx clawhub search <keyword> --registry https://skillhub.example.com
npx clawhub install <skill> --registry https://skillhub.example.com
npx clawhub install <namespace>--<skill> --registry https://skillhub.example.com
```

前端一键复制也应优先展示这种站点地址形式的安装命令，而不是要求用户先写入环境变量。

## 认证操作

发布、token 管理和私有资源访问需要显式 Bearer token。

```bash
curl https://skillhub.example.com/api/v1/auth/me \
  -H "Authorization: Bearer <TOKEN>"
```

发布示例：

```bash
curl -X POST https://skillhub.example.com/api/v1/publish \
  -H "Authorization: Bearer <TOKEN>" \
  -H "X-Request-Id: <uuid-v4>" \
  -F "file=@./my-skill.zip" \
  -F "namespace=<namespace-slug>"
```

## 可选：人工长期本地开发环境变量

环境变量能力仍然保留，但应限定为人工开发者的长期本地环境，不作为 agent 默认接入口径。

Linux/macOS:

```bash
export CLAWHUB_SITE=https://skillhub.example.com
export CLAWHUB_REGISTRY=https://skillhub.example.com
```

Windows PowerShell:

```powershell
$env:CLAWHUB_SITE = 'https://skillhub.example.com'
$env:CLAWHUB_REGISTRY = 'https://skillhub.example.com'
```

如果人工开发者明确需要持久登录态，也可以使用：

```bash
clawhub login --token <TOKEN>
```

Agent 默认不应执行该命令，除非用户明确要求配置长期本地 CLI 登录。

## Well-known 发现

```http
GET /.well-known/clawhub.json
```

响应：

```json
{
  "apiBase": "/api/v1"
}
```

## 兼容层 API

### Whoami

```http
GET /api/v1/whoami
```

也可以使用平台认证接口：

```http
GET /api/v1/auth/me
Authorization: Bearer <TOKEN>
```

### 搜索

```http
GET /api/v1/search?q={keyword}&page={page}&limit={limit}
```

### 解析

```http
GET /api/v1/resolve?slug={slug}&version={version}
```

### 下载

```http
GET /api/v1/download/{slug}/{version}
```

### 发布

```http
POST /api/v1/publish
Authorization: Bearer <TOKEN>
Content-Type: multipart/form-data

file: <zip-file>
namespace: <namespace-slug>
```

## 坐标映射

| VitalSkillhub 坐标 | ClawHub canonical slug |
|---|---|
| `@global/my-skill` | `my-skill` |
| `@team-name/my-skill` | `team-name--my-skill` |

## 不推荐作为 agent 默认行为

- 读取 `/registry/skill.md` 作为二阶段入口。
- 修改 `CLAWHUB_SITE` 或 `CLAWHUB_REGISTRY`。
- 执行 `clawhub login --token ...` 建立持久登录态。
- 把 `localhost:3000` 或 `localhost:8080` 当作公网入口。
- 默认调用管理、治理、删除、归档、恢复、冻结等高风险接口。

## 下一步

- [系统架构](../architecture/overview) - 了解架构设计
