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

## 🔜 Phase 3 — Categories
- [ ] schema: `Category` (id, name, slug, parentId? สำหรับ nested) + relation `Product.categoryId`
- [ ] domain `Category` + ports, CRUD `/categories` (perm `categories:*`)

## 🔜 Phase 4 — Variants / Colors / Images
- [ ] schema: `ProductVariant` (size/sku/price/stock), `Color`, `ProductImage`
- [ ] `GET /colors`
- [ ] `/products/:id/variants` (GET/POST/PATCH/DELETE)
- [ ] `/products/:id/images` (POST/DELETE) — ต้องมี upload (presign S3/MinIO ตาม doc/API.md `/upload/*`)

## 🔜 Phase 5 — Shop (public storefront)
- [ ] `GET /shop/categories`, `GET /shop/products`, `GET /shop/products/:id` (🔓 ไม่ต้อง login)
- [ ] filter/search/sort + เฉพาะสินค้า `status=ACTIVE`

## ⬜ Phase 6 — เสริม
- [ ] banners (`/banners`) — มีใน doc แต่ยังไม่ register
- [ ] event publishing (Kafka มีใน deps) เช่น `product.updated` ให้ order-service ฟัง stock

---

## 🔗 Cross-service
- **stock check ตอนสั่งซื้อ**: order-service ต้องเรียก product-service เช็ค/ตัด stock (หรือ event-driven ผ่าน Kafka)
- ใช้ `JWT_ACCESS_SECRET` ตัวเดียวกับ auth-service เพื่อ verify token

## 📌 หนี้ทางเทคนิคที่ควรเก็บ
- schema `Product` ตอนนี้ใช้ `status ProductStatus` แต่ domain entity ใช้ `isActive` — ต้อง reconcile ให้ตรง
- รวม auth guard/CurrentUser/Roles เป็น pattern เดียวกับ auth-service (อาจทำเป็น shared snippet)
