# VitalSkillhub 20260506 发布说明

本文记录当前 VitalSkillhub 二开版本的源码、镜像、部署和迁移约定。该版本接受当前代码修改，不再进行额外重构。

## 版本标识

推荐发布 tag：

```text
vitalskillhub-20260506
```

当前已补充的本地 Docker 镜像 tag：

```text
skillhub-server:vitalskillhub-20260506
skillhub-web:vitalskillhub-20260506
```

当前线上实例仍可使用 Compose project name：

```text
skillhub-second
```

注意：`skillhub-second` 是部署实例名，`vitalskillhub-20260506` 是产品版本名。两者不要混用。

## 当前维护策略

本版本定位为：

```text
基于上游 SkillHub 的 VitalSkillhub 下游产品分支
```

当前代码改动视为已接受结果。短期内不再继续重构品牌、主题、文案和 direct-site 集成方式。

后续维护重点：

- 保留 `vitalskillhub` 长期分支。
- 不把真实 `.env` 密码提交到 Git。
- 使用产品化镜像 tag 发布，而不是使用 `second-*` 作为迁移版本。
- 上游更新时再单独评估是否合并。

## 已接受的主要改动

- 前端品牌、文案和主题调整为 VitalSkillhub。
- 前端 quick start 和相关文档转向 direct-site 使用方式。
- OpenClaw / CLI 相关文档按 direct-site 模式更新。
- `compose.release.yml` 支持 server、web、scanner 分别指定版本。
- 当前部署使用独立端口，避免与已有服务冲突。

## 当前线上端口约定

当前 `skillhub-second` 使用：

```text
web:      3020 -> 80
server:   8081 -> 8080
postgres: 127.0.0.1:5433 -> 5432
redis:    127.0.0.1:6380 -> 6379
scanner:  container internal 8000
```

公网域名：

```text
https://skillhub-dev.vitalbridge.com
```

该域名通过 Nginx 反代到：

```text
http://127.0.0.1:3020
```

## 空库部署推荐

如果部署到新机器且不保留旧数据，只需要迁移镜像、compose 文件和 env 示例。

打包镜像：

```bash
TAG=vitalskillhub-20260506

docker save skillhub-server:$TAG skillhub-web:$TAG | gzip > skillhub-images-$TAG.tar.gz
```

新机器导入：

```bash
docker load < skillhub-images-vitalskillhub-20260506.tar.gz
```

准备配置：

```bash
cp .env.vitalskillhub.example .env.vitalskillhub
```

必须修改：

```text
POSTGRES_PASSWORD
BOOTSTRAP_ADMIN_PASSWORD
SKILLHUB_PUBLIC_BASE_URL
WEB_PORT
API_PORT
POSTGRES_PORT
REDIS_PORT
```

启动：

```bash
docker compose --env-file .env.vitalskillhub -p vitalskillhub -f compose.release.yml up -d
```

## 保留数据部署

如果未来要保留数据，需要额外迁移：

```text
PostgreSQL dump
skillhub_storage volume
```

推荐使用：

```bash
pg_dump -Fc
pg_restore
tar/gzip storage
```

不推荐直接拷贝 PostgreSQL volume。

## 镜像 tag 说明

当前历史构建 tag：

```text
second-20260506-vitalskillhub-001
```

这是当前机器第二套服务的构建 tag，不适合作为通用迁移版本。

当前产品化 tag：

```text
vitalskillhub-20260506
```

后续如果继续发布，建议使用：

```text
vitalskillhub-YYYYMMDD
vitalskillhub-YYYYMMDD-001
```

## Git 分支建议

当前二开分支：

```text
vitalskillhub
```

推荐长期维护关系：

```text
main             尽量跟随原项目主线
vitalskillhub    VitalSkillhub 长期二开分支
release/*        可选发布冻结分支
```

如果未来同步上游：

```bash
git fetch origin
git checkout vitalskillhub
git merge origin/main
```

如果后续增加 upstream remote，则应改为：

```bash
git fetch upstream
git checkout vitalskillhub
git merge upstream/main
```

## 验证命令

容器状态：

```bash
docker compose --env-file .env.vitalskillhub -p vitalskillhub -f compose.release.yml ps
```

后端健康：

```bash
curl -fsS http://127.0.0.1:8081/actuator/health
```

前端本机：

```bash
curl -fsSI http://127.0.0.1:3020
```

公网：

```bash
curl -k -fsSI https://skillhub-dev.vitalbridge.com
```

## 安全注意

- 不要提交 `.env.release.second` 或任何包含真实密码的 env 文件。
- 不要把线上数据库 dump 提交到 Git。
- 不要把管理员密码写入公开文档。
- 新机器部署时必须重新生成 PostgreSQL 密码和 bootstrap admin 密码。

## 当前结论

本版本已经可以作为一个可迁移的 VitalSkillhub 二开发布版维护。短期内建议不再改代码，只维护：

- Git 分支
- 镜像 tag
- env 示例
- 发布文档
- 部署 runbook
