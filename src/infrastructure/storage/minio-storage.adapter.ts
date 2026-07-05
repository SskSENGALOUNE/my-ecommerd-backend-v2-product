import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Client as MinioClient } from "minio";
import { FileUpload, IFileStorage } from "../../domain/storage/file-storage";
import type { AppConfig } from "../../config/app.config";

/**
 * MinIO / S3-compatible implementation of the object-storage port. Streams
 * bytes to a bucket and returns a public URL; deletes by object key.
 */
@Injectable()
export class MinioStorageAdapter implements IFileStorage, OnModuleInit {
  private readonly logger = new Logger(MinioStorageAdapter.name);
  private readonly client: MinioClient;
  private readonly cfg: AppConfig["minio"];

  constructor(private readonly config: ConfigService) {
    this.cfg = this.config.get<AppConfig>("app")!.minio;
    this.client = new MinioClient({
      endPoint: this.cfg.endpoint,
      port: this.cfg.port,
      useSSL: this.cfg.useSSL,
      accessKey: this.cfg.accessKey,
      secretKey: this.cfg.secretKey,
    });
  }

  async onModuleInit(): Promise<void> {
    // Best-effort bucket bootstrap; don't block startup if MinIO is unreachable.
    try {
      const exists = await this.client.bucketExists(this.cfg.bucket);
      if (!exists) {
        await this.client.makeBucket(this.cfg.bucket);
        this.logger.log(`Created MinIO bucket "${this.cfg.bucket}"`);
      }
      // Product images are public — allow anonymous read so the returned URLs
      // are directly fetchable by the storefront (buckets are private by default).
      await this.client.setBucketPolicy(
        this.cfg.bucket,
        JSON.stringify(this.publicReadPolicy()),
      );
    } catch (err) {
      this.logger.warn(
        `Could not verify/configure MinIO bucket "${this.cfg.bucket}" at startup: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }

  /** Anonymous read-only (s3:GetObject) policy for the whole bucket. */
  private publicReadPolicy(): object {
    return {
      Version: "2012-10-17",
      Statement: [
        {
          Effect: "Allow",
          Principal: { AWS: ["*"] },
          Action: ["s3:GetObject"],
          Resource: [`arn:aws:s3:::${this.cfg.bucket}/*`],
        },
      ],
    };
  }

  async upload(file: FileUpload): Promise<string> {
    await this.client.putObject(
      this.cfg.bucket,
      file.key,
      file.body,
      file.size,
      { "Content-Type": file.contentType },
    );
    return this.publicUrl(file.key);
  }

  async remove(key: string): Promise<void> {
    await this.client.removeObject(this.cfg.bucket, key);
  }

  private publicUrl(key: string): string {
    if (this.cfg.publicUrl) {
      return `${this.cfg.publicUrl.replace(/\/+$/, "")}/${key}`;
    }
    const protocol = this.cfg.useSSL ? "https" : "http";
    return `${protocol}://${this.cfg.endpoint}:${this.cfg.port}/${this.cfg.bucket}/${key}`;
  }
}
