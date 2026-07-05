import * as Joi from "joi";

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid("development", "test", "staging", "production")
    .default("development"),
  PORT: Joi.number().port().default(3001),
  SERVICE_NAME: Joi.string().default("product-service"),
  LOG_LEVEL: Joi.string()
    .valid("debug", "info", "warn", "error")
    .default("info"),

  DATABASE_URL: Joi.string()
    .uri({ scheme: ["postgresql", "postgres"] })
    .required(),

  // Must match auth-service's JWT_ACCESS_SECRET so tokens it mints verify here.
  JWT_ACCESS_SECRET: Joi.string().min(16).required(),

  // Shared secret for internal service-to-service calls (order-service → here).
  INTERNAL_API_KEY: Joi.string().min(16).required(),

  CORS_ORIGINS: Joi.string().default("*"),

  THROTTLE_TTL_MS: Joi.number().default(60_000),
  THROTTLE_LIMIT: Joi.number().default(100),

  BODY_LIMIT: Joi.string().default("1mb"),

  // ───── MinIO / S3 object storage (product images) ─────
  MINIO_ENDPOINT: Joi.string().default("localhost"),
  MINIO_PORT: Joi.number().port().default(9000),
  MINIO_USE_SSL: Joi.boolean().default(false),
  MINIO_ACCESS_KEY: Joi.string().default("minioadmin"),
  MINIO_SECRET_KEY: Joi.string().default("minioadmin"),
  MINIO_BUCKET: Joi.string().default("product-images"),
  // Public base URL images are served from; falls back to the MinIO endpoint.
  MINIO_PUBLIC_URL: Joi.string().uri().optional(),
  // Max upload size in bytes (default 5 MB).
  UPLOAD_MAX_BYTES: Joi.number().default(5 * 1024 * 1024),

  // ───── Kafka event publishing ─────
  KAFKA_ENABLED: Joi.boolean().default(false),
  KAFKA_BROKERS: Joi.string().default("localhost:9092"),
  KAFKA_CLIENT_ID: Joi.string().default("product-service"),
}).unknown(true);
