import { registerAs } from "@nestjs/config";

export type AppConfig = ReturnType<typeof appConfig>;

export const appConfig = registerAs("app", () => ({
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: parseInt(process.env.PORT ?? "3001", 10),
  serviceName: process.env.SERVICE_NAME ?? "product-service",
  logLevel: (process.env.LOG_LEVEL ?? "info") as
    | "debug"
    | "info"
    | "warn"
    | "error",
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? "",
  },
  internalApiKey: process.env.INTERNAL_API_KEY ?? "",
  corsOrigins: (process.env.CORS_ORIGINS ?? "*")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  bodyLimit: process.env.BODY_LIMIT ?? "1mb",
  throttle: {
    ttl: parseInt(process.env.THROTTLE_TTL_MS ?? "60000", 10),
    limit: parseInt(process.env.THROTTLE_LIMIT ?? "100", 10),
  },
  minio: {
    endpoint: process.env.MINIO_ENDPOINT ?? "localhost",
    port: parseInt(process.env.MINIO_PORT ?? "9000", 10),
    useSSL: process.env.MINIO_USE_SSL === "true",
    accessKey: process.env.MINIO_ACCESS_KEY ?? "minioadmin",
    secretKey: process.env.MINIO_SECRET_KEY ?? "minioadmin",
    bucket: process.env.MINIO_BUCKET ?? "product-images",
    publicUrl: process.env.MINIO_PUBLIC_URL ?? "",
    maxBytes: parseInt(
      process.env.UPLOAD_MAX_BYTES ?? `${5 * 1024 * 1024}`,
      10,
    ),
  },
  kafka: {
    enabled: process.env.KAFKA_ENABLED === "true",
    brokers: (process.env.KAFKA_BROKERS ?? "localhost:9092")
      .split(",")
      .map((b) => b.trim())
      .filter(Boolean),
    clientId: process.env.KAFKA_CLIENT_ID ?? "product-service",
  },
}));
