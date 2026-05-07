# OpenClaw / Agent 合规接入指南

结论先行：Agent 接入 VitalSkillhub 时，应只使用最终公开基址 URL，例如：

```text
https://skillhub.example.com
```

默认口径是：

- 固定域名直连。
- 匿名公开读。
- 写操作显式携带用户提供的 Bearer token。
- 不把 `3000`、`8080`、`80` 或容器端口写成 agent 协议前提。
- 不把 `/registry/skill.md` 作为默认二阶段入口。
- 不默认要求 agent 修改 `CLAWHUB_SITE` 或 `CLAWHUB_REGISTRY`。
- 不默认依赖持久登录态。

本文不仅适用于 OpenClaw，也适用于通过 `clawhub` CLI 接入的 CLI Coding Agent 或 Agent 助手。

## 推荐入口原则

生产、预发布和演示环境只给最终公开站点：

```text
https://skillhub.example.com
```

本地端口只用于开发调试：

| 入口 | 用途 | 是否推荐给 agent |
|---|---|---|
| `https://skillhub.example.com` | 生产 / 预发布公开站点 | 推荐 |
| `http://localhost:3000` | 本地前端开发 | 不推荐 |
| `http://localhost:8080` | 本地后端 API 调试 | 不推荐 |
| `5432` / `6379` | PostgreSQL / Redis | 禁止作为 agent 入口 |
| `9000` / `9001` / `8000` | 其他应用或内部服务 | 禁止作为 agent 入口 |

## 站点能力检查

Agent 或人工用户可以先检查：

```bash
curl https://skillhub.example.com/.well-known/clawhub.json
```

预期响应：

```json
{"apiBase":"/api/v1"}
```

## 匿名公开读

公开搜索、查看、解析和安装使用 `npx clawhub`，并在单次命令中显式指定站点：

```bash
npx clawhub search email --registry https://skillhub.example.com
npx clawhub search "" --registry https://skillhub.example.com
npx clawhub info my-skill --registry https://skillhub.example.com
npx clawhub install my-skill --registry https://skillhub.example.com
npx clawhub install my-namespace--my-skill --registry https://skillhub.example.com
```

全局命名空间 `@global` 下的 `PUBLIC` 技能可以匿名搜索、查看和下载。团队命名空间和非公开资源可能需要认证。

## 认证写操作

发布、token 管理、私有资源访问必须显式携带用户当前提供的 token。

检查 token：

```bash
curl https://skillhub.example.com/api/v1/auth/me \
  -H "Authorization: Bearer <TOKEN>"
```

发布技能包：

```bash
curl -X POST https://skillhub.example.com/api/v1/publish \
  -H "Authorization: Bearer <TOKEN>" \
  -H "X-Request-Id: <uuid-v4>" \
  -F "file=@./my-skill.zip" \
  -F "namespace=<namespace-slug>"
```

如果人工开发者明确希望长期本地使用 CLI，可以选择环境变量或 `clawhub login --token`。这仍然是可用能力，但不作为 agent 默认接入口径。

## 必要接口清单

推荐公开接口：

| 接口 | 说明 |
|---|---|
| `GET /.well-known/clawhub.json` | 站点发现 |
| `GET /api/v1/skills` | 技能列表 |
| `GET /api/v1/skills/{namespace}/{slug}` | 技能详情 |
| `GET /api/v1/skills/{namespace}/{slug}/versions` | 版本列表 |
| `GET /api/v1/skills/{namespace}/{slug}/download` | 下载 |
| `GET /api/v1/skills/{namespace}/{slug}/resolve` | 解析版本 |

推荐认证接口：

| 接口 | 说明 |
|---|---|
| `GET /api/v1/auth/me` | 校验当前 token |
| `POST /api/v1/publish` | 发布技能包 |
| `POST /api/v1/tokens` | 创建 token |
| `GET /api/v1/tokens` | token 列表 |
| `DELETE /api/v1/tokens/{id}` | 删除 token |
| `GET /api/v1/namespaces` | 命名空间列表 |
| `GET /api/v1/namespaces/{slug}` | 命名空间详情 |

不建议 agent 默认使用：

- `/api/v1/admin/**`
- 成员管理接口
- 审核 / 治理接口
- 归档、删除、恢复、冻结等治理接口

除非用户明确要求并提供具备权限的 token。

## Canonical Slug 映射

VitalSkillhub 内部使用 `@{namespace}/{skill}`，ClawHub 兼容层使用 canonical slug：

| VitalSkillhub 坐标 | ClawHub canonical slug |
|---|---|
| `@global/my-skill` | `my-skill` |
| `@my-team/my-skill` | `my-team--my-skill` |

规则：

- `--` 是命名空间分隔符。
- 没有 `--` 时默认解析为 `@global`。
- `latest` 只表示最新已发布版本。

## FAQ

### 为什么不推荐 `/registry/skill.md`？

它会把接入变成“先读一个转发文档，再按文档继续”的二阶段流程。对 agent 来说，这会增加入口歧义、缓存风险和指令来源复杂度。推荐直接把最终公开站点作为唯一 registry。

### 为什么不默认修改环境变量？

Agent 默认修改 `CLAWHUB_SITE` 或 `CLAWHUB_REGISTRY` 会污染用户本机长期环境。单次命令显式 `--registry` 更可审计、更容易回滚，也更适合多站点并存。

### 为什么不默认 `clawhub login --token`？

持久登录态会把 token 留在本机环境中。Agent 写操作应只使用用户当前明确提供的 Bearer token，除非用户明确要求配置长期本地开发环境。

### 为什么不能把 `localhost:3000` 或 `localhost:8080` 发给 agent？

这些是开发端口，不是稳定公开入口。真实部署可能经过 `80`、`443`、`8443`、Ingress、负载均衡、反向代理或 Docker 端口映射。Agent 应只关心最终公开基址 URL。
