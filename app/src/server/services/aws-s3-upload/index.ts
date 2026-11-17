import config from "@/server/config";
import log from "@/server/utils/log";
import {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
} from "@aws-sdk/client-s3";

// Create a single S3Client instance to be reused
export const s3 = new S3Client({
    credentials: {
        accessKeyId: config.aws.ACCESS_KEY_ID,
        secretAccessKey: config.aws.SECRET_ACCESS_KEY,
    },
    region: config.aws.s3.REGION,
    // Set a timeout of 5 minutes for requests
    requestHandler: {
        requestTimeout: 300000, // 5 minutes in milliseconds
    },
});

export async function uploadToS3(
    workspaceId: string,
    file: File,
    fileName?: string,
) {
    try {
        const fileBlob = file as Blob;
        const fileType = file.type;
        const fileKey = `${workspaceId}/${fileName ?? file.name}`;
        const buffer = Buffer.from(await fileBlob.arrayBuffer());

        const uploadParams = {
            Bucket: config.aws.s3.VIDEOS_BUCKET_NAME,
            Key: fileKey,
            Body: buffer,
            ContentType: fileType,
            // Add server-side encryption
            // ServerSideEncryption: "AES256",
        };
        const response = await s3.send(new PutObjectCommand(uploadParams));
        const url = `https://${config.aws.s3.VIDEOS_BUCKET_NAME}.s3.${config.aws.s3.REGION}.amazonaws.com/${encodeURIComponent(fileKey)}`;
        return { response, url };
    } catch (error) {
        log.error("Error uploading file to S3", {
            error,
            workspaceId,
            fileName: file.name,
        });

        throw new Error("Failed to upload file to S3");
    }
}

export async function downloadFromS3(fileName: string): Promise<Buffer> {
    try {
        const downloadParams = {
            Bucket: config.aws.s3.VIDEOS_BUCKET_NAME,
            Key: fileName,
        };
        const response = await s3.send(new GetObjectCommand(downloadParams));

        if (!response.Body) {
            throw new Error("Empty response body");
        }

        return Buffer.from(await response.Body.transformToByteArray());
    } catch (error) {
        log.error("Error downloading file from S3", {
            error,
            fileName,
        });
        throw new Error("Failed to download file from S3");
    }
}
