import {
    GetObjectCommand,
    PutObjectCommand,
    S3Client,
} from "@aws-sdk/client-s3";
import { createWriteStream, createReadStream } from "fs";
import { pipeline } from "stream";
import { promisify } from "util";
import * as mime from "mime-types";
import config from "@/config";
import log from "@/services/log";

export const s3 = new S3Client({
    region: config.aws.region,
    credentials: {
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey,
    },
    // Set a timeout of 5 minutes for requests
    requestHandler: {
        requestTimeout: 300000, // 5 minutes in milliseconds
    },
});

const streamPipeline = promisify(pipeline);

/**
 * Downloads a file from S3 to a local path.
 *
 * @param params - Object containing bucketName, key, and downloadPath.
 * @returns A promise that resolves when the file is downloaded.
 */
export const downloadFileFromS3 = async (
    bucketName: string,
    key: string,
    downloadPath: string,
): Promise<void> => {
    log.debug(`Downloading s3://${bucketName}/${key} to ${downloadPath}`);
    const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: key,
    });

    const response = await s3.send(command);

    if (!response.Body) {
        throw new Error("No response body");
    }

    await streamPipeline(
        response.Body as NodeJS.ReadableStream,
        createWriteStream(downloadPath),
    );
};

/**
 * Uploads a file to S3.
 *
 * @param bucketName
 * @param key
 * @param filePath
 */
export const uploadFileToS3 = async (
    bucketName: string,
    key: string,
    filePath: string,
): Promise<string> => {
    const fileStream = createReadStream(filePath);
    const contentType = mime.lookup(filePath) || "application/octet-stream";

    const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: fileStream,
        ContentType: contentType,
        //ACL: pub? 'public-read' : 'private',
    });

    await s3.send(command);

    // Return the public URL of the uploaded file
    const publicUrl = `https://${bucketName}.s3.amazonaws.com/${key}`;
    return publicUrl;
};
