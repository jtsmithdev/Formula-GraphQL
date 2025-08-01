import Axios from "axios";
import { signUrl, extractKey } from "../upload/s3";
import { default as configdata } from "../../config/database.json";
import { ConfigData, Config } from "../../config.types";
import {
  Context,
  IFormulaOcrInput,
  FormulaOcrResult,
  IFormulaOcrResponse,
  FormulaOcrApiResponse,
  IMathPixOcrHeader,
  IMathPixOcrBody,
  STATUS,
  IBaseFailureResponse,
  IFormulaOcrResult,
} from "../../models";

const env = process.env.NODE_ENV || "dev";
const config: ConfigData = (configdata as Config)[env];
const BUCKET_NAME = config.s3.BUCKET_NAME;

const convertApi = async (img: IFormulaOcrInput, forceBucket: boolean): Promise<FormulaOcrApiResponse> => {
  const headers: IMathPixOcrHeader = {
    "content-type": "application/json",
    // eslint-disable-next-line prettier/prettier
    "app_id": config.formulaocrapi.app_id,
    // eslint-disable-next-line prettier/prettier
    "app_key": config.formulaocrapi.app_key,
  };

  const key = extractKey(BUCKET_NAME, img.location);
  if (!key && forceBucket) {
    return {
      error: {
        status: STATUS.FAILURE,
        message: "Key not found",
        errorCode: "keyNotFound",
      },
    };
  }
  const signedUrl = (key && signUrl(BUCKET_NAME, key)) || img.location;
  const body: IMathPixOcrBody = {
    src: signedUrl,
    ocr: ["math", "text"],
    // eslint-disable-next-line prettier/prettier
    "skip_recrop": true,
    formats: ["latex_normal"],
  };

  try {
    return await Axios.post(config.formulaocrapi.url, body, {
      headers,
    });
  } catch (err) {
    return {
      error: {
        status: STATUS.FAILURE,
        message: "Could not connect to api",
        errorCode: "connectionError",
      },
    };
  }
};

export const convertImgToLatex = async (
  img: IFormulaOcrInput,
  context: Context
): Promise<IFormulaOcrResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  try {
    const { location } = img;
    const dbFormularocr: IFormulaOcrResult | null = await FormulaOcrResult.findOne({ location });
    if (dbFormularocr) {
      const formularocr: IFormulaOcrResult = dbFormularocr.toObject();

      const { errorCode, errorData } = formularocr;
      if (errorCode && errorData) {
        return {
          status: STATUS.FAILURE,
          message: "No formula found",
          errorCode,
          errorData: [errorData],
        };
      }

      return {
        data: formularocr,
        status: STATUS.SUCCESS,
      };
    }
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: "convert image to latex fail",
      errorCode: "database-connection-fail",
      errorData: [err.message],
    };
  }
  const isUserAuthorized: boolean = await context.user.hasRole("creator");
  const formulaOcrRes = await convertApi(img, !isUserAuthorized);

  if (formulaOcrRes.error) {
    return formulaOcrRes.error;
  }

  if (formulaOcrRes.data && formulaOcrRes.data.error) {
    // eslint-disable-next-line camelcase
    const errorInfo = formulaOcrRes.data.error_info || { id: "", message: "" };

    await FormulaOcrResult.create({
      location: img.location,
      errorCode: errorInfo.id || "unknown",
      errorData: errorInfo.message || "unknown",
    });

    return {
      status: STATUS.FAILURE,
      message: "No formula found",
      errorCode: errorInfo.id || "unknown",
      errorData: [errorInfo.message || "unknown"],
    };
  }

  try {
    const formulaOcrResult = await FormulaOcrResult.create({
      location: img.location,
      // eslint-disable-next-line camelcase
      latex: (formulaOcrRes.data && formulaOcrRes.data.latex_normal) || "",
    });

    return {
      data: formulaOcrResult,
      status: STATUS.SUCCESS,
    };
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: "convert image to latex fail",
      errorCode: "database-connection-fail",
      errorData: [err.message],
    };
  }
};
