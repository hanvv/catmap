# Catmap 小程序 Go 后端设计稿

## 背景

当前小程序前端已经完成了微信小程序迁移，但数据仍然来自本地 mock。现在需要构建一个只服务小程序的真实后端，用 Go 实现，替换 mock 数据，并支持真实登录、读写、审核和图片存储。

已确认的约束：
- 只给微信小程序用，不需要兼容当前 Web 端。
- 数据库使用 PostgreSQL。
- 用户身份使用微信登录。
- 图片使用对象存储。
- 猫咪新增和状态更新采用“先审后发”。
- 猫咪位置使用真实经纬度。
- 部署方式采用 Docker。

## 目标

1. 用真实 API 替换前端 mock 数据。
2. 提供猫咪列表、详情、点赞、用户统计、Journal、创建猫咪、状态更新、图片上传。
3. 支持微信小程序登录和用户身份识别。
4. 支持审核流，避免未审核内容直接公开。
5. 保持前端接入成本低，接口字段尽量贴近当前 UI 需要。

## 非目标

- 不做 Web 端后端兼容。
- 不拆微服务。
- 不做完整独立管理后台 UI。
- 不做 PostGIS 第一版迁移。
- 不做复杂推荐、搜索、消息通知、实时聊天。

## 总体架构

```text
微信小程序
  │
  │ HTTPS JSON API
  ▼
Go API 单体服务
  ├─ auth: 微信登录、token、用户创建
  ├─ users: 用户资料、统计、Journal 聚合
  ├─ cats: 列表、详情、创建、状态更新、点赞
  ├─ media: 对象存储上传签名、媒体元数据
  ├─ reviews: 审核队列、通过/拒绝
  └─ admin: 基础管理接口

PostgreSQL
  ├─ users
  ├─ cats
  ├─ cat_badges
  ├─ cat_status_updates
  ├─ media_assets
  ├─ user_favorites
  ├─ user_stamps
  └─ review_items

对象存储
  └─ avatars / covers / status photos
```

### 架构原则

- 采用一个 Go 可执行程序，内部按领域模块化，不一开始拆服务。
- PostgreSQL 是业务事实来源，前端 mock 只作为历史过渡。
- 后端输出 DTO 时兼容当前小程序页面字段，降低改造成本。
- 所有用户可见的新增内容都必须走审核流。

## 技术选型

- Go：实现 API 服务。
- PostgreSQL：业务数据库。
- 对象存储：存头像、封面、状态照片。
- Docker Compose：本地开发和部署一致化。
- 迁移工具：Go 侧使用迁移文件管理 schema 变更。

## 目录结构建议

```text
backend/
  cmd/api/main.go
  internal/
    config/
    db/
    auth/
    users/
    cats/
    media/
    reviews/
    journal/
    admin/
    http/
      handlers/
      middleware/
      dto/
    domain/
    repository/
    service/
  migrations/
  seeds/
  docs/
  Dockerfile
  docker-compose.yml
```

### 模块职责

- `auth`：wx.login code 换 openid / session，签发 token。
- `users`：用户资料、统计、手账聚合。
- `cats`：猫列表、详情、创建、状态更新、附近查询、点赞。
- `media`：上传签名、文件元数据。
- `reviews`：审核项流转。
- `journal`：徽章、印章、收藏、近况聚合。
- `admin`：审核列表和基础运营接口。
- `http`：路由、鉴权、中间件、统一错误响应、DTO 映射。

## 数据模型

### users

```text
id uuid pk
openid text unique not null
unionid text null
nickname text null
avatar_url text null
role text not null default 'user'   -- user / admin
created_at timestamptz not null
updated_at timestamptz not null
```

### cats

```text
id uuid pk
name text not null
description text null
avatar_media_id uuid null references media_assets(id)
cover_media_id uuid null references media_assets(id)
latitude numeric(10,7) not null
longitude numeric(10,7) not null
status text not null default 'active'  -- active / sleeping / hidden / unknown
friendliness smallint not null check (friendliness between 1 and 5)
last_seen_at timestamptz null
created_by uuid null references users(id)
review_status text not null default 'pending'  -- pending / approved / rejected
visibility text not null default 'private'
created_at timestamptz not null
updated_at timestamptz not null
```

说明：
- 用户提交的新猫默认是 `review_status = pending` 且 `visibility = private`。
- 审核通过时，若由用户提交，则后端将其切换为 `visibility = public`。
- 管理员或 seed 数据可以直接创建 `visibility = public` 的记录。

### cat_badges

```text
id uuid pk
cat_id uuid references cats(id)
label text not null
icon text null
sort_order int not null default 0
```

### cat_status_updates

```text
id uuid pk
cat_id uuid references cats(id)
user_id uuid references users(id)
status text not null
note text null
latitude numeric(10,7) null
longitude numeric(10,7) null
media_id uuid null references media_assets(id)
review_status text not null default 'pending'
created_at timestamptz not null
reviewed_at timestamptz null
reviewed_by uuid null references users(id)
```

### media_assets

```text
id uuid pk
owner_user_id uuid references users(id)
bucket text not null
object_key text not null
url text not null
mime_type text not null
size_bytes bigint not null
purpose text not null  -- cat_avatar / cat_cover / status_photo
review_status text not null default 'pending'  -- pending / approved / rejected
created_at timestamptz not null
reviewed_at timestamptz null
reviewed_by uuid null references users(id)
```

约束：
- `UNIQUE(bucket, object_key)`。
- `bucket + object_key` 是媒体的幂等键。

说明：
- 对象存储使用私有桶。
- `url` 仅作为内部对象定位，不作为公开访问地址。
- `pending` / `rejected` 媒体不得直接返回给小程序，也不得生成可公开访问的永久 URL。
- 客户端永远只拿到短期签名 URL，`url` / `objectKey` 只用于后端内部处理。
- 只有 `approved` 媒体才允许生成短期签名 URL，并允许绑定到猫或状态更新。
- 详情接口返回的签名 URL 必须带 `expiresAt`，过期后由后端重新签发。

### user_favorites

```text
user_id uuid references users(id)
cat_id uuid references cats(id)
created_at timestamptz not null
primary key (user_id, cat_id)
```

### user_stamps

```text
id uuid pk
user_id uuid references users(id)
cat_id uuid references cats(id)
source text not null  -- favorite / sighting / admin
created_at timestamptz not null
unique(user_id, cat_id, source)
```

### review_items

```text
id uuid pk
item_type text not null  -- cat / status_update / media
item_id uuid not null
revision int not null default 1
submitted_by uuid references users(id)
status text not null default 'pending'  -- pending / approved / rejected
reason text null
reviewed_by uuid null references users(id)
reviewed_at timestamptz null
created_at timestamptz not null
unique(item_type, item_id, revision)
```

`review_items` 是统一审核入口，不是唯一状态来源。

约束：
- 为每个 `(item_type, item_id)` 建一条部分唯一索引，只允许一条 `status = pending` 的待审记录。
- 历史记录靠 `revision` 保留；同一对象被拒后重提时，使用同一 `item_id` 的下一版 `revision`。
- 并发提交时，数据库必须保证最终只有一条 pending。

每个业务对象只允许存在一条待审记录；拒绝后若要重提，必须创建同一 `item_id` 的下一版 `revision`，而不是创建另一条同 revision 的 pending。审核动作的副作用如下：
- `cat` 通过：`cats.review_status = approved`；如果该猫原本处于 `visibility = private`，审批通过时改为 `public`。
- `cat` 拒绝：`cats.review_status = rejected`，并保持不可见。
- `status_update` 通过：`cat_status_updates.review_status = approved`，并进入猫详情和 Journal 聚合。
- `status_update` 拒绝：`cat_status_updates.review_status = rejected`，不进入公共时间线。
- `media` 通过：`media_assets.review_status = approved`，仅允许生成短期签名 URL，并允许绑定到猫或状态更新；媒体本身仍然始终是私有对象。
- `media` 拒绝：`media_assets.review_status = rejected`，保持私有且不可绑定。

提交时序：
- `POST /cats` 先落一条猫草稿，再创建对应 `review_item`。
- `POST /status-updates` 先落一条状态更新草稿，再创建对应 `review_item`。
- `POST /uploads/presign` 只负责生成上传凭证；文件上传成功后再写 `media_assets`，并创建对应 `review_item`。
- 如果同一业务对象被拒绝后再次提交，后端保留原 `item_id`，只递增 `revision`。

### 索引建议

- `cats(review_status, visibility)`
- `cats(latitude, longitude)`
- `cat_status_updates(cat_id, review_status, created_at desc)`
- `media_assets(review_status, created_at)`
- `user_favorites(user_id)`
- `user_stamps(user_id)`
- `review_items(status, created_at)`

第一版先不用 PostGIS。附近查询先用 bounding box + Haversine 计算，后续再评估迁移。

### 可见性规则

- 公共列表和详情只读取 `review_status = approved AND visibility = public` 的猫。
- `pending` 和 `rejected` 内容都不应进入公共列表。
- `visibility` 只表示管理员是否主动隐藏已审核内容；审核状态仍然独立保留。
- 媒体必须先通过审核，才能绑定到公共猫或状态更新。

## API 设计

### 认证

#### `POST /api/v1/auth/wechat/login`
请求：
```json
{ "code": "wx-login-code" }
```

响应：
```json
{
  "data": {
    "accessToken": "...",
    "user": {
      "id": "...",
      "nickname": "...",
      "avatarUrl": "...",
      "role": "user"
    }
  },
  "error": null,
  "requestId": "..."
}
```

说明：
- 小程序先 `wx.login` 获取 code。
- 后端换取 openid / session。
- 后端查找或创建 user。
- 返回短期 token。

### 猫咪列表

#### `GET /api/v1/cats`
支持参数：
- `view=map|journal`
- `limit`
- `cursor`
- `bbox` 或 `lat/lng/radius`
- `sort=distance|recent`

返回字段尽量贴近前端当前需要：
- `id`
- `name`
- `avatarUrl`
- `coverUrl`
- `latitude`
- `longitude`
- `displayPosition`
- `status`
- `badges`
- `distance`
- `friendliness`
- `lastSeen`
- `isLiked`

排序规则：
- 传入位置参数时优先按 `distance asc`。
- 未传位置参数时默认按 `last_seen_at desc, created_at desc`。
- 返回分页游标 `nextCursor` 和 `hasMore`。

### 猫咪详情

#### `GET /api/v1/cats/{id}`
返回完整详情：
- 基础信息
- 徽章
- 图片
- 最近状态
- 当前用户是否点赞

#### `GET /api/v1/cats/{id}/status-updates`
返回该猫的公共状态时间线，支持分页：
- `limit`
- `cursor`

```json
{
  "data": {
    "items": [],
    "nextCursor": null,
    "hasMore": false
  },
  "error": null,
  "requestId": "..."
}
```

### 点赞 / 取消点赞

#### `POST /api/v1/cats/{id}/favorite`
#### `DELETE /api/v1/cats/{id}/favorite`

### 用户统计 / Journal

#### `GET /api/v1/me/stats`
#### `GET /api/v1/me/journal`

返回：
- stamps
- photos
- level
- badges
- 最近收藏 / 打卡 / 提交记录

DTO 约定：
- `GET /cats` 和 `GET /cats/{id}` 返回 `avatarUrl`、`coverUrl`、`avatarUrlExpiresAt`、`coverUrlExpiresAt`。
- `GET /cats/{id}` 还返回 `statusUpdates` 的分页对象，结构与 `GET /cats/{id}/status-updates` 一致。
- 前端只消费这些字段，不直接拼接对象存储地址。
- `mediaId` 仅用于写接口绑定媒体，不作为公共展示字段。
- `GET /me/stats` 返回 `{ stamps, photos, level, badges }`。
- `GET /me/journal` 返回 `{ recentFavorites, recentSightings, recentSubmissions, badges, stamps }`。
- `POST /cats`、`POST /cats/{id}/status-updates` 返回创建后的 `id`、`reviewStatus`、`createdAt` 和必要的回显字段。
- `GET /admin/reviews` 返回 `items[]`、`nextCursor`、`hasMore`，每项包含 `id, itemType, itemId, revision, status, reason, submittedBy, createdAt`。

关键 DTO 示例：
```json
{
  "data": {
    "items": [
      {
        "id": "...",
        "itemType": "cat",
        "itemId": "...",
        "revision": 1,
        "status": "pending",
        "reason": null,
        "submittedBy": "...",
        "createdAt": "2026-05-25T10:00:00Z"
      }
    ],
    "nextCursor": null,
    "hasMore": false
  },
  "error": null,
  "requestId": "..."
}
```

### 新增猫咪

#### `POST /api/v1/cats`
请求示例：
```json
{
  "name": "Boss Orange",
  "description": "...",
  "latitude": 22.3,
  "longitude": 114.17,
  "avatarMediaId": "...",
  "coverMediaId": "...",
  "badges": [
    { "label": "Pharmacy Security", "icon": "💊" }
  ]
}
```

规则：
- 创建后默认 `review_status=pending`。
- 用户提交时先落草稿，再创建审核项。
- 通过审核后，若 `visibility` 仍为 `private`，后端会将其切换为 `public`。
- 审核通过前不会进入公共列表。

### 状态更新

#### `POST /api/v1/cats/{id}/status-updates`
请求示例：
```json
{
  "status": "sleeping",
  "note": "在咖啡店睡觉",
  "latitude": 22.3,
  "longitude": 114.17,
  "mediaId": "..."
}
```

规则：
- 默认 `pending`。
- 先落草稿，再创建审核项。
- 审核通过后才进入公共数据和 Journal 聚合。

### 上传

#### `POST /api/v1/uploads/presign`
返回对象存储上传凭证或签名 URL，并返回 `uploadToken`。

#### `POST /api/v1/uploads/complete`
请求示例：
```json
{
  "uploadToken": "...",
  "bucket": "catmap",
  "objectKey": "media/2026/05/25/xxx.jpg",
  "purpose": "cat_avatar",
  "sizeBytes": 123456,
  "mimeType": "image/jpeg",
  "etag": "abc123"
}
```

响应示例：
```json
{
  "data": {
    "mediaId": "...",
    "reviewItemId": "...",
    "reviewStatus": "pending"
  },
  "error": null,
  "requestId": "..."
}
```

规则：
- 以 `bucket + objectKey` 作为幂等键。
- `complete` 与 `review_items` 创建必须在同一数据库事务内完成。
- 后端校验对象存在，可选校验 `etag` / `sizeBytes` / `mimeType`；若与已签发任务不一致，必须拒绝并回滚。
- 同一对象重复提交 `complete` 必须返回同一条 `media_assets` 和同一条审核链路，不能重复创建审核项。
- 若对象已存在且状态已不是 `pending`，后续重复提交直接返回现有记录。

流程：
1. 小程序请求签名。
2. 直传对象存储。
3. 小程序调用 `uploads/complete`，后端校验对象存在并写 `media_assets`。
4. 后端同步创建对应 `review_items`，默认 `review_status=pending`。
5. 媒体审核通过后，才允许绑定到猫或状态更新。

### 管理接口

#### `GET /api/v1/admin/reviews`
#### `POST /api/v1/admin/reviews/{id}/approve`
#### `POST /api/v1/admin/reviews/{id}/reject`
#### `GET /api/v1/admin/cats`
#### `PATCH /api/v1/admin/cats/{id}`

请求示例：
```json
{ "reason": "图片模糊或内容不符" }
```

管理端鉴权规则：
- 仅 `users.role = admin` 可访问。
- 普通用户访问返回 `403 FORBIDDEN`。
- `reject` 请求体里的 `reason` 必填。

审核副作用应由后端服务统一执行，并且必须在单个数据库事务内完成：
- 审核通过时同步更新业务表和 `review_items.status`。
- 审核拒绝时同步更新业务表和 `review_items.status`，并记录 `reason`。
- `review_items.status` 只能从 `pending` 迁移到 `approved` 或 `rejected` 一次；重复审核请求必须被拒绝。
- 审核 `cat` 或 `status_update` 时必须硬校验关联媒体均已 `approved`；若引用未通过媒体，审批必须失败。
- 媒体审核必须在绑定前通过，否则相关猫或状态更新不能公开。

第一版可先不做完整管理 UI，只保留可用的管理 API。

## 统一响应格式

成功：
```json
{ "data": {}, "error": null, "requestId": "..." }
```

失败：
```json
{
  "data": null,
  "error": {
    "code": "CAT_NOT_FOUND",
    "message": "Cat not found"
  },
  "requestId": "..."
}
```

### 建议错误码

- `UNAUTHORIZED`
- `FORBIDDEN`
- `CAT_NOT_FOUND`
- `REVIEW_PENDING`
- `ALREADY_FAVORITED`
- `INVALID_INPUT`
- `UPLOAD_FAILED`
- `INTERNAL_ERROR`

## 小程序接入策略

前端替换顺序建议：

1. `wxapp/utils/constants.js` 替换为 API 客户端。
2. `pages/index/index.js` 改成请求真实接口。
3. 先接只读接口：`cats`、`stats`、`journal`。
4. 再接点赞、详情、创建、状态更新。
5. 最后接上传和审核流。

迁移原则：
- 先保持 UI 结构不变。
- 先替换数据来源，再改页面结构。
- 先做读接口，再做写接口。
- 接口字段先兼容当前前端，再逐步清理历史字段。

## 部署方案

### 本地

- Go API
- PostgreSQL
- MinIO
- `.env` 配置微信 appid/secret、数据库连接、对象存储参数

### 生产

- Go API 部署到 VPS 或云服务器
- PostgreSQL 独立托管或容器化
- 对象存储使用云服务
- HTTPS + 反向代理
- 日志和数据库备份

### Docker Compose

建议 `docker-compose.yml` 包含：
- `api`
- `postgres`
- `minio`

## 测试策略

### Go 后端
- 单元测试：service 规则、权限、距离计算、审核流转
- 集成测试：handler + PostgreSQL + migrations
- 契约测试：保证前端依赖 DTO 字段稳定
- 上传测试：签名、落库、绑定媒体

### 前端替换验证
- 猫列表首屏加载
- 猫详情打开
- 点赞/取消点赞
- Journal 展示
- 新增猫进入 pending
- 审核通过后可见

## 实施路线图

### 阶段 1：后端骨架
- 初始化 Go 项目
- 配置、日志、数据库、路由
- 微信登录
- token 鉴权

### 阶段 2：只读替换
- `GET /cats`
- `GET /cats/{id}`
- `GET /me/stats`
- 前端从 mock 切真实 API

### 阶段 3：写入和审核
- 新增猫
- 状态更新
- 点赞/取消点赞
- 审核队列

### 阶段 4：图片上传
- 上传签名
- 媒体元数据
- 猫头像/封面/状态图

### 阶段 5：管理能力
- 审核列表
- 审核通过/拒绝
- 基础运营查询

## 结论

第一版最合适的方案是：**Go 单体后端 + PostgreSQL + 微信登录 + 对象存储 + 先审后发**。它能替换当前 mock 数据，又不会把系统复杂度一次性拉得太高，适合当前小程序的规模和后续演进。
