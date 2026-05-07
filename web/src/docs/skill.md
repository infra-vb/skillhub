---
name: vitalskillhub-direct-site
description: Use this when you need to search, inspect, install, or publish agent skills against a VitalSkillhub public site. Connect directly to the final public base URL and use explicit Bearer tokens only for authenticated write operations.
---

# VitalSkillhub Direct Site

Use this skill when a user gives you a VitalSkillhub public site URL, for example `https://skillhub.example.com`.

The expected integration model is direct-site access:

- Treat the provided site URL as the registry base URL.
- Do not fetch `/registry/skill.md` as a second-stage instruction source.
- Do not modify `CLAWHUB_SITE` or `CLAWHUB_REGISTRY` by default.
- Use anonymous public read operations without a token.
- Use an explicit user-provided Bearer token only for publish, token management, or private resource access.

## Site Capability Check

Check the public discovery endpoint first:

```bash
curl https://skillhub.example.com/.well-known/clawhub.json
```

Expected response:

```json
{"apiBase":"/api/v1"}
```

## Public Read Workflows

Use the `clawhub` CLI with an explicit registry every time:

```bash
npx clawhub search email --registry https://skillhub.example.com
npx clawhub info my-skill --registry https://skillhub.example.com
npx clawhub install my-skill --registry https://skillhub.example.com
npx clawhub install team-name--my-skill --registry https://skillhub.example.com
```

Use an empty query when the user wants a broad listing:

```bash
npx clawhub search "" --registry https://skillhub.example.com
```

## Coordinate Rules

VitalSkillhub has two naming forms:

| VitalSkillhub coordinate | Canonical slug for `clawhub` |
|---|---|
| `@global/my-skill` | `my-skill` |
| `@team-name/my-skill` | `team-name--my-skill` |

Rules:

- `--` is the namespace separator in the compatibility layer.
- If there is no `--`, the skill is treated as `@global/...`.
- `latest` resolves to the latest published version only.
- Public skills in `@global` can be searched, inspected, and downloaded anonymously.
- Team namespace skills and non-public skills may require authentication.

## Authenticated Operations

Only use a token when the user explicitly provides it for the current task.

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

Token management and namespace-private reads also require the explicit Bearer token.

## Boundaries

Do not use these as the default agent workflow:

- Reading `https://skillhub.example.com/registry/skill.md`.
- Exporting `CLAWHUB_SITE` or `CLAWHUB_REGISTRY`.
- Running `clawhub login --token ...` unless the user explicitly requests persistent local CLI auth.
- Treating `localhost:3000`, `localhost:8080`, or a raw container port as the public agent entrypoint.
- Calling admin, governance, deletion, archive, restore, freeze, or member-management APIs unless the user explicitly asks and provides an appropriate token.

## Package Contract

VitalSkillhub expects OpenSkills-style packages with `SKILL.md` as the package entry point.
