import Axios from "axios";
import qs from "querystring";

import { default as configdata } from "../../config/database.json";
import { ConfigData, Config } from "../../config.types";

import {
  Context,
  IEquationClassify,
  IEquationClassifyInput,
  IEquationClassifyResponse,
  EquationClassifyApiResponse,
  STATUS,
  IBaseFailureResponse,
} from "../../models";

const env = process.env.NODE_ENV || "dev";
const config: ConfigData = (configdata as Config)[env];

const apiUrl = config.equationClassify.url;

export const classifyEquation = async (
  equation: IEquationClassifyInput,
  context: Context
): Promise<IEquationClassifyResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  try {
    const body = {
      equations: JSON.stringify([{ equation: equation.latex }]),
    };
    const res: EquationClassifyApiResponse = await Axios.post(apiUrl, qs.stringify(body));
    if (!res.data.classify[0] || !res.data.classify[0].type) {
      return {
        status: STATUS.FAILURE,
        message: "classify equation fail",
        errorCode: "noResults",
      };
    }

    const data: IEquationClassify = {
      latex: equation.latex,
      type: res.data.classify[0].type,
    };

    return {
      data,
      status: STATUS.SUCCESS,
    };
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: err.message,
      errorCode: "unknown",
    };
  }
};
