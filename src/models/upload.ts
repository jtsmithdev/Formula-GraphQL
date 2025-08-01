import { ReadStream } from "fs";

export interface IUpload {
  Bucket: string;
  Key: string;
  Body: ReadStream;
  ACL?: string;
}

export interface IUploadResponse {
  Location?: string;
}

export interface IUploadResponseError {
  statusCode: string;
  code: string;
}

export interface S3Config {
  ID: string;
  SECRET: string;
  BUCKET_NAME: string;
}

export interface IFile extends File {
  createReadStream: () => ReadStream;
  filename: string;
}
