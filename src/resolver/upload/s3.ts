import AWS from "aws-sdk";

import { default as configdata } from "../../config/database.json";
import { ConfigData, Config } from "../../config.types";
import { IUpload, IUploadResponse } from "../../models";

const env = process.env.NODE_ENV || "dev";
const config: ConfigData = (configdata as Config)[env];

// Enter copied or downloaded access ID and secret key here
const ID = config.s3.ID;
const SECRET = config.s3.SECRET;

export const s3 = new AWS.S3({
  accessKeyId: ID,
  secretAccessKey: SECRET,
});

export const extractKey = (bucket: string, url: string): string => {
  const isS3 = new RegExp(`^https://${bucket}\\.s3.amazonaws.com`);
  if (!isS3.test(url)) {
    return "";
  }
  const parse = new URL(url);
  return parse.pathname.replace(/^\//, "");
};

export const signUrl = (bucket: string, key: string): string => {
  const signedUrlExpireSeconds = 60;

  const url = s3.getSignedUrl("getObject", {
    Bucket: bucket,
    Key: key,
    Expires: signedUrlExpireSeconds,
  });
  return url;
};

export const uploadImage = (file: IUpload): Promise<IUploadResponse> =>
  new Promise<IUploadResponse>((resolve, reject) => {
    s3.upload(file, (err: Error, data: IUploadResponse) => {
      if (err) {
        reject(err);
      } else {
        resolve(data);
      }
    });
  });
