/** A file to persist in object storage. */
export interface FileUpload {
  /** Object key / path within the bucket, e.g. "products/<id>/<uuid>.png". */
  key: string;
  body: Buffer;
  contentType: string;
  size: number;
}

/**
 * Domain port for object storage (images, etc.). Infrastructure provides the
 * concrete adapter (MinIO / S3). Keeps the storage SDK out of the domain and
 * application layers.
 */
export interface IFileStorage {
  /** Store the object and return its publicly accessible URL. */
  upload(file: FileUpload): Promise<string>;
  /** Remove an object by key. Should be a no-op if it does not exist. */
  remove(key: string): Promise<void>;
}

export const FILE_STORAGE = Symbol("FILE_STORAGE");
