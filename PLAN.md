# Product Service — Implementation Plan

แผนการพัฒนา product-service (อ้างอิง [../../doc/API.md](../../doc/API.md))
สถาปัตยกรรม: NestJS + Clean Architecture + CQRS + Prisma (โครงเดียวกับ auth-service)

Legend: ✅ เสร็จ · 🔜 ถัดไป · ⬜ ยังไม่ทำ

---

## ✅ Phase 1 — Product core (เสร็จบางส่วน)
- `Product` entity + CRUD: `POST/GET/GET :id/PUT :id/DELETE :id /products`
- repo + mapper + pagination, DTOs, GlobalExceptionFilter, Swagger
- ⚠️ ตอนนี้ routes **ยังไม่มี auth guard** — `createdBy` รับมาจาก body (ควรมาจาก JWT)

---

## ✅ Phase 2 — Auth/RBAC integration  ⭐ (เสร็จ)
> copy `RolesGuard` pattern จาก auth-service มาใช้ (verify JWT ด้วย `JWT_ACCESS_SECRET` ที่แชร์)

- [x] `JwtAuthGuard` — inject domain port `ITokenVerifier` (`TOKEN_VERIFIER`), adapter `JwtTokenVerifier` (`@nestjs/jwt`, secret จาก `app.jwt.accessSecret`)
- [x] `RolesGuard` + `@Roles()` / `@CurrentUser()` decorators (copy โครงจาก auth-service)
- [x] เปลี่ยน `createdBy`/`updatedBy` ให้ดึงจาก `@CurrentUser('sub')` แทน body (ลบ field ออกจาก DTO แล้ว)
- [x] ป้องกันทุก route ด้วย `@Roles(ADMIN, SUPER_ADMIN)` (role-based; ยังไม่ได้ทำ permission แบบ `products:*` แบบละเอียด)
- [x] env: เพิ่ม `JWT_ACCESS_SECRET` (Joi required, min 16) + `.env.example`
- [ ] public routes ย้ายไป Shop (Phase 5) — ตอนนี้ทุก route เป็น admin
- **หมายเหตุ:** wire ผ่าน re-export `AuthInfrastructureModule` จาก `product-infrastructure.module` เพื่อคง `test:arch` violation ไว้ที่ 1 edge เดียว (house pattern); ยังไม่มี unit test สำหรับ guard

## ✅ Phase 3 — Categories (เสร็จ)
- [x] schema: `Category` (id, name, slug, description?, parentId? = nested tree) + relation `Product.categoryId` (nullable, `onDelete: SetNull`); self-relation ก็ `SetNull` (ลบ parent → ลูกเลื่อนเป็น root)
- [x] domain `Category` entity (slugify auto จาก name, กัน self-parent) + `ICategoryRepository` port
- [x] CQRS: create/update/delete commands + get-by-id/get-all(paginated) queries + handlers
- [x] infra: `CategoryMapper` + `CategoryRepositoryImpl` + `CategoryInfrastructureModule` (re-export `AuthInfrastructureModule` ตาม house pattern)
- [x] CRUD `/categories` (👑 `@Roles(ADMIN, SUPER_ADMIN)`) — update กัน cycle (ห้ามย้ายไปใต้ descendant), `parentId: null` = ย้ายเป็น root
- [x] `Product` รับ/คืน `categoryId` (create/update DTO + response + handler validate ว่ามี category จริง)
- **หมายเหตุ:** ยังเป็น role-based (ยังไม่ทำ perm ละเอียด `categories:*`); reconcile หนี้ `status`→`isActive` แล้ว (schema เดิม drift — client/domain ใช้ `isActive`; ตัด `slug`/`currency`/`version`/`deletedAt` ที่ไม่เคย wire ออก; `price` = `Float`); `test:arch` มี presentation→infra edge เพิ่มเป็น 2 (1 ต่อ feature module — house pattern เดียวกับ product); migration `20260705000000_add_categories` เขียนมือ (ไม่มี DB ตอนทำ — baseline migration เดิมเป็น boilerplate ที่ไม่ตรง schema ต้อง reconcile ด้วย `prisma migrate` กับ DB จริง)

## ✅ Phase 4 — Variants / Colors / Images (เสร็จ)
- [x] schema: `ProductVariant` (size/sku/price?/stock, `onDelete: Cascade` กับ product), `Color` (name unique + hexCode), `ProductImage` (url/objectKey/alt/isPrimary/sortOrder, cascade)
- [x] domain entities + ports (`IColorRepository`, `IProductVariantRepository`, `IProductImageRepository`) + `IFileStorage` port
- [x] `GET/POST/DELETE /colors` (มากกว่า doc นิดเพื่อ seed สีได้)
- [x] `/products/:id/variants` (GET/POST/PATCH/DELETE) — validate product+color, กัน SKU ซ้ำ
- [x] `/products/:id/images` (GET/POST/DELETE) — **upload แบบ proxy multipart** ผ่าน service → **MinIO** (ไม่ใช่ presign; ต่างจาก doc/API.md `/upload/*`) ลบ image ลบ object ใน MinIO ด้วย
- **upload:** เพิ่ม dep `minio`, `MinioStorageAdapter` (bucket auto-create, public URL), env `MINIO_*` + `UPLOAD_MAX_BYTES`; validate mimetype `image/*` + ขนาด

## ✅ Phase 5 — Shop (public storefront) (เสร็จ)
- [x] `GET /shop/categories`, `GET /shop/products`, `GET /shop/products/:id` (🔓 ไม่มี guard) + `GET /shop/banners`
- [x] filter (`categoryId`, `search`) / sort / paginate + เฉพาะสินค้า `isActive=true` (detail คืน 404 ถ้า inactive) — detail รวม category + variants + images

## ✅ Phase 6 — เสริม (เสร็จ)
- [x] banners CRUD `/banners` (👑 admin) + register แล้ว
- [x] event publishing (Kafka): `IEventPublisher` port + `KafkaEventPublisher` (no-op ถ้า `KAFKA_ENABLED=false`) — publish `product.created/updated/deleted` → topic `product-events` (order-service ฟัง stock ได้)
- **หมายเหตุ:** `ReserveStockHandler` ยังไม่ publish event (ตัด stock ตอน checkout) — เก็บเป็น follow-up ให้ order sync stock; perm ยังเป็น role-based (`ADMIN`/`SUPER_ADMIN`) ไม่ใช่ `*:*` ละเอียด; `test:arch` presentation→infra edges = 6 (1 ต่อ feature module ตาม house pattern; shop มี 2 เพราะรวม catalog+banner)

---

## 🔗 Cross-service
- **stock check ตอนสั่งซื้อ**: order-service ต้องเรียก product-service เช็ค/ตัด stock (หรือ event-driven ผ่าน Kafka)
- ใช้ `JWT_ACCESS_SECRET` ตัวเดียวกับ auth-service เพื่อ verify token

## ✅ Verified end-to-end (2026-07-05)
- รันจริงผ่าน `docker-compose` (Postgres :5440 + MinIO :9100/9101, isolated ports) + `.env` + `npm run start:dev`
- Smoke test 15/15: category(nested) → color → product(+categoryId) → variant → **upload รูปเข้า MinIO** → shop public (list/detail/categories/banners) + negative cases (401/409/404) + fetch รูปจาก MinIO ได้ (200)
- **2 bug ที่เจอตอนรันจริง (typecheck จับไม่ได้) แก้แล้ว:**
  1. `UploadImageDto.file` โดน global `forbidNonWhitelisted` reject ทุก upload (400) → ตัด `file` ออกจาก DTO, doc ผ่าน `@ApiBody` schema แทน
  2. MinIO bucket เป็น private default → URL รูปที่คืน fetch ไม่ได้ (403) → `MinioStorageAdapter` set public-read policy ตอน bootstrap

## 📌 หนี้ทางเทคนิคที่ควรเก็บ
- ~~schema `Product` `status` vs domain `isActive`~~ — reconcile แล้วใน Phase 3
- ~~migration history พัง (baseline boilerplate)~~ — **squash เป็น baseline เดียว `20260705145727_init`** ตรง schema, apply กับ DB จริงแล้ว
- รวม auth guard/CurrentUser/Roles เป็น pattern เดียวกับ auth-service (อาจทำเป็น shared snippet)
- ⚠️ `.env` ใช้ port 5440/9100 (dedicated); `.env.example` ยังเป็น 5432/9000 (default ถ้า port ว่าง) — จำไว้ตอน deploy จริง
