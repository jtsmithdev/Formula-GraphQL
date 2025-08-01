import uuid from "uuid/v4";

import { uploadImage } from "./s3";
import { IUpload, IUploadResponse, Context, IFile, STATUS, IBaseFailureResponse } from "../../models";
import { default as configdata } from "../../config/database.json";
import { ConfigData, Config } from "../../config.types";

const env = process.env.NODE_ENV || "dev";
const config: ConfigData = (configdata as Config)[env];

const BUCKET_NAME = config.s3.BUCKET_NAME;

export interface S3Location {
  data?: {
    location?: string;
  };
  status: string;
  message?: string;
  errorCode?: string;
  errorData?: string[];
}

export const uploadImgToS3 = async (
  context: Context,
  file: Promise<IFile>
): Promise<S3Location | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  // Setting up S3 upload parameters
  const { createReadStream, filename } = await file;
  const stream = createReadStream();

  const fileData: IUpload = {
    Bucket: BUCKET_NAME,
    Key: `${filename}_${uuid()}`,
    Body: stream,
  };

  try {
    const uploadRes: IUploadResponse = await uploadImage(fileData);

    return {
      data: {
        location: uploadRes.Location,
      },
      status: STATUS.SUCCESS,
    };
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: err.code,
      errorCode: err.statusCode,
    };
  }
};
