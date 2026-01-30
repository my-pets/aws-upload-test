import { S3Client, HeadObjectCommand } from "@aws-sdk/client-s3";
import { DynamoDBClient, UpdateItemCommand } from "@aws-sdk/client-dynamodb";

const s3 = new S3Client({});
const ddb = new DynamoDBClient({});

export const handler = async (event) => {
  for (const record of event.Records) {
    try {
      const msg = JSON.parse(record.body);

      const s3Record = msg.Records ? msg.Records[0].s3 : msg;
      const bucket = s3Record.bucket.name;
      const key = s3Record.object.key;

      const uploadId = key.split("/")[1];

      const head = await s3.send(
        new HeadObjectCommand({
          Bucket: bucket,
          Key: key,
        })
      );

      await ddb.send(
        new UpdateItemCommand({
          TableName: process.env.UPLOADS_TABLE,
          Key: { uploadId: { S: uploadId } },
          UpdateExpression:
            "SET #s = :s, fileKey = :k, fileSize = :fs, contentType = :ct, processedAt = :p",
          ExpressionAttributeNames: { "#s": "status" },
          ExpressionAttributeValues: {
            ":s": { S: "DONE" },
            ":k": { S: key },
            ":fs": { N: String(head.ContentLength) },
            ":ct": { S: head.ContentType || "unknown" },
            ":p": { S: new Date().toISOString() },
          },
        })
      );

      console.log("Processed successfully:", uploadId);
    } catch (err) {
      console.error("Error processing record:", record, err);
    }
  }
};
