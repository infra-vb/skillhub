# Second Stack Runbook

This runbook keeps a second SkillHub release stack separate from the existing
`skillhub-staging` stack on the same host.

## Identity

- Compose project: `skillhub-second`
- Env file: `.env.release.second`
- Compose file: `compose.release.yml`
- Web port: `81`
- API port: `8081`
- PostgreSQL host port: `127.0.0.1:5433`
- Redis host port: `127.0.0.1:6380`

The release compose network and volumes are project-scoped, so using
`-p skillhub-second` prevents accidental reuse of `skillhub-staging` containers
and volumes.

## Prepare

Create the runtime env file:

```sh
cp .env.release.second.example .env.release.second
```

Edit `.env.release.second` before startup:

- Replace `POSTGRES_PASSWORD`.
- Replace `BOOTSTRAP_ADMIN_PASSWORD`.
- Pin `SKILLHUB_VERSION` when the stack should be reproducible.
- Keep `SESSION_COOKIE_SECURE=false` only while using plain HTTP on port `81`.

## Safe Checks

These commands do not start or stop containers:

```sh
make validate-second-release-config
make second-ports
make second-config
make second-ps
make second-logs SERVICE=server
```

## Lifecycle

Starting, stopping, pulling images, recreating containers, or deleting volumes
changes live service state. Confirm the operation with the server maintainer
before running these commands.

```sh
docker compose -p skillhub-second --env-file .env.release.second -f compose.release.yml up -d
docker compose -p skillhub-second --env-file .env.release.second -f compose.release.yml down
docker compose -p skillhub-second --env-file .env.release.second -f compose.release.yml logs --tail=200 server
docker compose -p skillhub-second --env-file .env.release.second -f compose.release.yml ps
```

Do not use `make staging` for this stack. The staging target is intended for the
`skillhub-staging` project and can collide with the already running staging
environment on this host.
