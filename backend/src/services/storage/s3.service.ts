import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { env } from "../../config/env";

const s3 = new S3Client({
  region: env.AWS_REGION,
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY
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
        Bucket: env.AWS_S3_BUCKET,
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType
      })
    );
  },

  async downloadBuffer(key: string) {
    const response = await s3.send(new GetObjectCommand({ Bucket: env.AWS_S3_BUCKET, Key: key }));
    if (!response.Body) throw new Error("S3 object body was empty.");
    return streamToBuffer(response.Body as NodeJS.ReadableStream);
  },

  async deleteObject(key: string) {
    await s3.send(new DeleteObjectCommand({ Bucket: env.AWS_S3_BUCKET, Key: key }));
  },

  async createReadUrl(key: string, expiresIn = 300) {
    return getSignedUrl(s3, new GetObjectCommand({ Bucket: env.AWS_S3_BUCKET, Key: key }), { expiresIn });
  }
};
