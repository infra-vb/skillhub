# OpenClaw / Agent Compliance Integration Guide

Bottom line: agents should connect to VitalSkillhub by using the final public base URL, for example:

```text
https://skillhub.example.com
```

Default integration posture:

- Connect directly to the fixed public domain.
- Use anonymous public reads.
- Use an explicit user-provided Bearer token for write operations.
- Do not treat `3000`, `8080`, `80`, or container ports as protocol requirements.
- Do not use `/registry/skill.md` as the default second-stage entrypoint.
- Do not ask agents to modify `CLAWHUB_SITE` or `CLAWHUB_REGISTRY` by default.
- Do not rely on persistent local login state by default.

This guide applies to OpenClaw and to other CLI coding agents or agent assistants that use the `clawhub` CLI.

## Recommended Entrypoint

For production, staging, and demos, provide only the final public site:

```text
https://skillhub.example.com
```

Development ports are for local debugging only:

| Entrypoint | Purpose | Recommended for agents |
|---|---|---|
| `https://skillhub.example.com` | Production / staging public site | Yes |
| `http://localhost:3000` | Local frontend development | No |
| `http://localhost:8080` | Local backend API debugging | No |
| `5432` / `6379` | PostgreSQL / Redis | Never |
| `9000` / `9001` / `8000` | Other apps or internal services | Never |

## Site Capability Check

Agents or human users can start with:

```bash
curl https://skillhub.example.com/.well-known/clawhub.json
```

Expected response:

```json
{"apiBase":"/api/v1"}
```

## Anonymous Public Reads

Public search, inspect, resolve, and install operations should use `npx clawhub` with an explicit registry on each command:

```bash
npx clawhub search email --registry https://skillhub.example.com
npx clawhub search "" --registry https://skillhub.example.com
npx clawhub info my-skill --registry https://skillhub.example.com
npx clawhub install my-skill --registry https://skillhub.example.com
npx clawhub install my-namespace--my-skill --registry https://skillhub.example.com
```

`PUBLIC` skills under the global namespace `@global` can be searched, inspected, and downloaded anonymously. Team namespace resources and non-public resources may require authentication.

## Authenticated Writes

Publishing, token management, and private resource access must carry the token that the user explicitly provided for the current task.

Check the token:

```bash
curl https://skillhub.example.com/api/v1/auth/me \
  -H "Authorization: Bearer <TOKEN>"
```

Publish a package:

```bash
curl -X POST https://skillhub.example.com/api/v1/publish \
  -H "Authorization: Bearer <TOKEN>" \
  -H "X-Request-Id: <uuid-v4>" \
  -F "file=@./my-skill.zip" \
  -F "namespace=<namespace-slug>"
```

Environment variables and `clawhub login --token` remain available for human developers who explicitly want a persistent local setup. They are not the default agent integration pattern.

## Required Interface Set

Recommended public interfaces:

| Endpoint | Purpose |
|---|---|
| `GET /.well-known/clawhub.json` | Site discovery |
| `GET /api/v1/skills` | Skill listing |
| `GET /api/v1/skills/{namespace}/{slug}` | Skill details |
| `GET /api/v1/skills/{namespace}/{slug}/versions` | Version listing |
| `GET /api/v1/skills/{namespace}/{slug}/download` | Download |
| `GET /api/v1/skills/{namespace}/{slug}/resolve` | Version resolution |

Recommended authenticated interfaces:

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/auth/me` | Validate current token |
| `POST /api/v1/publish` | Publish package |
| `POST /api/v1/tokens` | Create token |
| `GET /api/v1/tokens` | List tokens |
| `DELETE /api/v1/tokens/{id}` | Delete token |
| `GET /api/v1/namespaces` | List namespaces |
| `GET /api/v1/namespaces/{slug}` | Namespace details |

Agents should not use these by default:

- `/api/v1/admin/**`
- Member management APIs
- Review / governance APIs
- Archive, delete, restore, freeze, or similar governance APIs

Use them only when the user explicitly asks and provides a sufficiently privileged token.

## Canonical Slug Mapping

VitalSkillhub internally uses `@{namespace}/{skill}`. The ClawHub compatibility layer uses canonical slugs:

| VitalSkillhub coordinate | ClawHub canonical slug |
|---|---|
| `@global/my-skill` | `my-skill` |
| `@my-team/my-skill` | `my-team--my-skill` |

Rules:

- `--` is the namespace separator.
- A slug without `--` resolves to `@global`.
- `latest` means the latest published version only.

## FAQ

### Why not recommend `/registry/skill.md`?

It turns integration into a two-stage flow: first read a forwarding document, then continue from that document. For agents, that adds entrypoint ambiguity, cache risk, and instruction-source complexity. Prefer the final public site as the only registry.

### Why not modify environment variables by default?

Agent-written `CLAWHUB_SITE` or `CLAWHUB_REGISTRY` values can pollute the user's long-lived local environment. Per-command `--registry` is easier to audit, easier to roll back, and safer when multiple sites coexist.

### Why not use `clawhub login --token` by default?

Persistent login state leaves a token on the local machine. Agent writes should use only the Bearer token the user explicitly provides for the current task, unless the user asks for a persistent local developer setup.

### Why not give agents `localhost:3000` or `localhost:8080`?

Those are development ports, not stable public entrypoints. Real deployments may use `80`, `443`, `8443`, ingress, load balancers, reverse proxies, or Docker port mappings. Agents should only care about the final public base URL.
