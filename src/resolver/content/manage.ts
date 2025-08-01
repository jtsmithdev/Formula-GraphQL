import { Types } from "mongoose";
import { isEmpty } from "lodash";

import {
  Context,
  Content,
  IContent,
  IContentInput,
  IContentResponse,
  InputType,
  IInputType,
  IInputTypeResponse,
  IContentQueryInput,
  IContentQueryResponse,
  IInputTypeQueryInput,
  IInputTypeQueryResponse,
  IBaseFailureResponse,
  STATUS,
  REQUIRED_CONTENT_FIELDS,
} from "../../models";

const relatedContentReducer = async (
  accumulator: Promise<string[]>,
  currentValue: string
): Promise<string[]> => {
  const existValue = await checkRelatedContentExist(currentValue);
  const acc = await accumulator;
  if (existValue !== "exist") {
    return Promise.resolve([...acc, currentValue]);
  }

  return accumulator;
};

const errorReducer = (param: IContentInput): ((accumulator: string[], currentValue: string) => string[]) => (
  accumulator: string[],
  currentValue: string
): string[] => {
  if (!param[currentValue]) {
    return [...accumulator, `empty-${currentValue}`];
  }
  return accumulator;
};

const checkRelatedContentExist = async (_id: string): Promise<string> => {
  if (!Types.ObjectId.isValid(_id)) {
    return "invalid";
  }

  const relatedContent = await Content.findById(_id);
  if (isEmpty(relatedContent)) {
    return "not-exist";
  }

  return "exist";
};

export const getRelatedContents = async (param: string[]): Promise<IContent[]> => {
  const result: IContent[] = await Content.find({ _id: { $in: param }, archived: { $ne: true } }).exec();
  return result;
};

export const createContent = async (
  param: IContentInput,
  context: Context
): Promise<IContentResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  const isUserAuthorized: boolean = await context.user.hasRole("creator");
  if (!isUserAuthorized) {
    return {
      status: STATUS.FAILURE,
      message: "create content fail",
      errorCode: "unauthorized",
    };
  }

  if (param.inputTypeId) {
    if (!Types.ObjectId.isValid(param.inputTypeId)) {
      return {
        status: STATUS.FAILURE,
        message: "create content fail",
        errorCode: "invalid-inputType-id",
      };
    }
  }

  if (param.regionId) {
    if (!Types.ObjectId.isValid(param.regionId)) {
      return {
        status: STATUS.FAILURE,
        message: "create content fail",
        errorCode: "invalid-region-id",
      };
    }
  }

  param.language = isEmpty(param.language) ? "en" : param.language;

  const errorTxt = REQUIRED_CONTENT_FIELDS.reduce(errorReducer(param), []);

  if (errorTxt.length > 0) {
    return {
      status: STATUS.FAILURE,
      message: "create content fail",
      errorCode: "missing-fields",
      errorData: errorTxt,
    };
  }

  if (param.relatedContents && param.relatedContents.length > 0) {
    const { relatedContents } = param;
    const resultTxt = await relatedContents.reduce(relatedContentReducer, Promise.resolve([]));

    if (resultTxt.length > 0) {
      return {
        status: STATUS.FAILURE,
        message: "create content fail",
        errorCode: "invalid-relatedContents-id",
        errorData: resultTxt,
      };
    }
  }

  try {
    const content = await Content.create(param);
    return {
      data: content,
      status: STATUS.SUCCESS,
    };
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: "current language value is longer than the maximum allowed length(6)",
      errorCode: "contents-validation-failed",
    };
  }
};

export const updateContent = async (
  param: IContentInput,
  context: Context
): Promise<IContentResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  const isUserAuthorized: boolean = await context.user.hasRole("creator");
  if (!isUserAuthorized) {
    return {
      status: STATUS.FAILURE,
      message: "update content fail",
      errorCode: "unauthorized",
    };
  }

  if (!param._id) {
    return {
      status: STATUS.FAILURE,
      message: "update content fail",
      errorCode: "missing-object-id",
    };
  }

  if (!Types.ObjectId.isValid(param._id)) {
    return {
      status: STATUS.FAILURE,
      message: "update content fail",
      errorCode: "invalid-object-id",
    };
  }

  if (param.inputTypeId) {
    if (!Types.ObjectId.isValid(param.inputTypeId)) {
      return {
        status: STATUS.FAILURE,
        message: "create content fail",
        errorCode: "invalid-inputType-id",
      };
    }
  }

  if (param.regionId) {
    if (!Types.ObjectId.isValid(param.regionId)) {
      return {
        status: STATUS.FAILURE,
        message: "create content fail",
        errorCode: "invalid-region-id",
      };
    }
  }

  if (param.relatedContents) {
    const { relatedContents } = param;
    const resultTxt = await relatedContents.reduce(relatedContentReducer, Promise.resolve([]));

    if (resultTxt.length > 0) {
      return {
        status: STATUS.FAILURE,
        message: "update content fail",
        errorCode: "invalid-relatedContents-id",
        errorData: resultTxt,
      };
    }
  }
  try {
    const content = await Content.findByIdAndUpdate({ _id: param._id }, param, { new: true });
    if (!content) {
      return {
        status: STATUS.FAILURE,
        message: "update content fail",
        errorCode: "empty-content",
      };
    }

    return {
      data: content,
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

export const createInputType = async (
  param: IInputType,
  context: Context
): Promise<IInputTypeResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  const isUserAuthorized: boolean = await context.user.hasRole("creator");
  if (!isUserAuthorized) {
    return {
      status: STATUS.FAILURE,
      message: "create inputType fail",
      errorCode: "unauthorized",
    };
  }

  if (!param.name) {
    return {
      status: STATUS.FAILURE,
      message: "create inputType fail",
      errorCode: "empty-name",
    };
  }

  try {
    const inputType = await InputType.create(param);
    return {
      data: inputType,
      status: STATUS.SUCCESS,
    };
  } catch (err) {
    if (err.code === 11000) {
      return {
        status: STATUS.FAILURE,
        message: `InputType with "${err.keyValue.name}" name value is already exist.`,
        errorCode: "duplicate",
      };
    }

    return {
      status: STATUS.FAILURE,
      message: err.message,
      errorCode: "unKnown",
    };
  }
};

export const findContent = async (
  param: IContentQueryInput,
  context: Context
): Promise<IContentQueryResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  if (param._id) {
    if (!Types.ObjectId.isValid(param._id)) {
      return {
        status: STATUS.FAILURE,
        message: "find content fail",
        errorCode: "invalid-object-id",
      };
    }
  }

  try {
    const contents = await Content.find({ ...param, archived: { $ne: true } }).exec();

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
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: "find content fail",
      errorCode: "database-connection-fail",
      errorData: [err.message],
    };
  }
};

export const findInputType = async (
  param: IInputTypeQueryInput,
  context: Context
): Promise<IInputTypeQueryResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  if (param._id) {
    if (!Types.ObjectId.isValid(param._id)) {
      return {
        status: STATUS.FAILURE,
        message: "find inputType fail",
        errorCode: "invalid-object-id",
      };
    }
  }

  try {
    const inputTypes = await InputType.find(param).exec();

    if (isEmpty(inputTypes)) {
      return {
        data: [],
        status: STATUS.SUCCESS,
      };
    }

    return {
      data: inputTypes,
      status: STATUS.SUCCESS,
    };
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: "find inputType fail",
      errorCode: "database-connection-fail",
      errorData: [err.message],
    };
  }
};
