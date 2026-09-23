import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { env } from "../../config/env";

/**
 * Cloudflare R2 speaks the S3 protocol, so the AWS SDK is reused purely as
 * an S3 client — no AWS account is involved. The `S3_*` env vars are named
 * after the protocol, not the vendor. R2 requires an explicit endpoint and
 * uses the region "auto"; it does not need path-style addressing.
 */
const s3 = new S3Client({
  region: env.S3_REGION,
  endpoint: env.S3_ENDPOINT,
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY
  }
});

const streamToBuffer = async (stream: NodeJS.ReadableStream): Promise<Buffer> => {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
};

export const s3Service = {
  makeDocumentKey(userId: string, originalName: string) {
    const extension = path.extname(originalName).toLowerCase();
    return `users/${userId}/documents/${randomUUID()}${extension}`;
  },

  async uploadBuffer(input: { key: string; body: Buffer; contentType: string }) {
    await s3.send(
      new PutObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType
      })
    );
  },

  async downloadBuffer(key: string) {
    const response = await s3.send(new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: key }));
    if (!response.Body) throw new Error("Stored object body was empty.");
    return streamToBuffer(response.Body as NodeJS.ReadableStream);
  },

  async deleteObject(key: string) {
    await s3.send(new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: key }));
  }
};
