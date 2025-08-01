import { Types } from "mongoose";
import uuid from "uuid/v4";
import Axios from "axios";
import qs from "querystring";
import { isEmpty } from "lodash";

import {
  STATUS,
  Context,
  IUpload,
  IUploadResponse,
  UNIFIED_QUERY_STEP,
  IUnifiedQueryStepError,
  UnifiedQueryStepResponse,
  IUnifiedQueryInput,
  IUnifiedQueryResponse,
  IBaseFailureResponse,
  IFormulaOcrInput,
  IFormulaOcrResult,
  FormulaOcrResult,
  EquationClassifyApiResponse,
  Content,
} from "../../models";

import { default as configdata } from "../../config/database.json";
import { ConfigData, Config } from "../../config.types";
import { uploadImage } from "../upload";

const env = process.env.NODE_ENV || "dev";
const config: ConfigData = (configdata as Config)[env];

const BUCKET_NAME = config.s3.BUCKET_NAME;
const classifyApiUrl = config.equationClassify.url;

export const formatError = async (
  promise: Promise<UnifiedQueryStepResponse>,
  type: UNIFIED_QUERY_STEP
): Promise<[null | IUnifiedQueryStepError, null | UnifiedQueryStepResponse]> => {
  try {
    const data = await promise;
    return [null, data];
  } catch (err) {
    const error = Object.assign(err, { type });
    return [error, null];
  }
};

export const findContentFromImg = async (
  context: Context,
  param: IUnifiedQueryInput
): Promise<IUnifiedQueryResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  if (param.regionId && !Types.ObjectId.isValid(param.regionId)) {
    return {
      status: STATUS.FAILURE,
      message: "find content from image fail",
      errorCode: "invalid-object-id",
    };
  }

  const { createReadStream, filename } = await param.img;
  const stream = createReadStream();
  const fileData: IUpload = {
    Bucket: BUCKET_NAME,
    Key: `${filename}_${uuid()}`,
    Body: stream,
  };

  const [uploadErr, uploadData] = await formatError(uploadImage(fileData), UNIFIED_QUERY_STEP.UPLOAD);

  if (uploadErr) {
    return {
      status: STATUS.FAILURE,
      message: "upload image to s3 fail",
    };
  }

  const imgLocation = uploadData as IUploadResponse;
  if (!imgLocation.Location) {
    return {
      status: STATUS.FAILURE,
      message: "upload image to s3 fail.",
    };
  }
  const dbFormulaOcr = await isFormulaOcrExistInDB({ location: imgLocation.Location });
  if (!dbFormulaOcr) {
    return {
      status: STATUS.FAILURE,
      message: "convert image to latex fail",
    };
  }

  const classifyBody = { equations: JSON.stringify([{ equation: dbFormulaOcr.latex }]) };
  const [classifyErr, classifyData] = await formatError(
    Axios.post(classifyApiUrl, qs.stringify(classifyBody)),
    UNIFIED_QUERY_STEP.CLASSIFY
  );

  if (classifyErr) {
    return {
      status: STATUS.FAILURE,
      message: "classify equation fail",
    };
  }

  const classifyResponse = classifyData as EquationClassifyApiResponse;
  if (!classifyResponse.data.classify[0] || !classifyResponse.data.classify[0].type) {
    return {
      status: STATUS.FAILURE,
      message: "classify equation fail",
      errorCode: "noResults",
    };
  }

  const equationType = classifyResponse.data.classify[0].type;
  const contents = await Content.find({
    name: equationType,
    regionId: param.regionId,
    language: param.language,
    archived: { $ne: true },
  });

  if (isEmpty(contents)) {
    return {
      data: [],
      status: STATUS.SUCCESS,
    };
  }

  return {
    data: contents,
    status: STATUS.SUCCESS,
  };
};

export const isFormulaOcrExistInDB = async (img: IFormulaOcrInput): Promise<IFormulaOcrResult | null> => {
  const { location } = img;
  const dbFormulaOcr = await FormulaOcrResult.findOne({ location });

  if (!dbFormulaOcr) return null;

  const formulaOcr: IFormulaOcrResult = dbFormulaOcr.toObject();
  const { errorCode, errorData } = formulaOcr;

  if (errorCode && errorData) return null;
  return formulaOcr;
};
