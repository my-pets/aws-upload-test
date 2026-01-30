### installation

```cmd
npm install
sls deploy
```

### create presigned url

```cmd
curl -X POST https://<api>/uploads
```

response

```cmd
{
  "uploadId": "<uploadId>",
  "uploadUrl": "<uploadUrl>"
}
```

### upload text file

```cmd
curl -X PUT -T <uploadFileName> "<uploadUrl>"
```
empty response


### check status

```cmd
curl https://<api>/uploads/<uploadId>
```

response

```cmd
{
  "contentType": "binary/octet-stream",
  "createdAt": "2026-01-29T20:17:11.311Z",
  "fileKey": "uploads/f7416a5c-8eb6-4b76-87a8-a918917c2d0b",
  "fileSize": "12",
  "processedAt": "2026-01-29T20:17:54.661Z",
  "status": "DONE", // or PENDING
  "uploadId": "f7416a5c-8eb6-4b76-87a8-a918917c2d0b"
}
```
