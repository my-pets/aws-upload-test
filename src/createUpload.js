import { randomUUID } from "crypto";
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const ddb = new DynamoDBClient({});
const s3 = new S3Client({});

export const handler = async () => {
  const uploadId = randomUUID();
  const key = `uploads/${uploadId}`;

  await ddb.send(
    new PutItemCommand({
      TableName: process.env.UPLOADS_TABLE,
      Item: {
        uploadId: { S: uploadId },
        status: { S: "PENDING" },
        createdAt: { S: new Date().toISOString() },
      },
    }),
  );

  const url = await getSignedUrl(
    s3,
    new PutObjectCommand({
      Bucket: process.env.UPLOADS_BUCKET,
      Key: key,
    }),
    { expiresIn: 3600 }, // 30 min for test task
  );

  return {
    statusCode: 200,
    body: JSON.stringify({ uploadId, uploadUrl: url }),
  };
};
