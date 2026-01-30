import { DynamoDBClient, GetItemCommand } from "@aws-sdk/client-dynamodb";

const ddb = new DynamoDBClient({});

export const handler = async (event) => {
  const uploadId = event.pathParameters.uploadId;

  const res = await ddb.send(
    new GetItemCommand({
      TableName: process.env.UPLOADS_TABLE,
      Key: { uploadId: { S: uploadId } },
    }),
  );

  if (!res.Item) {
    return { statusCode: 404, body: "Not found" };
  }

  return {
    statusCode: 200,
    body: JSON.stringify(
      Object.fromEntries(
        Object.entries(res.Item).map(([k, v]) => [k, Object.values(v)[0]]),
      ),
    ),
  };
};
