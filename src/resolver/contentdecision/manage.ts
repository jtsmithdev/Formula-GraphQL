import { Types } from "mongoose";
import { isEmpty } from "lodash";

import {
  Context,
  Content,
  InputType,
  IContentDecisionInput,
  IContentDecisionResponse,
  ContentDecision,
  STATUS,
  REQUIRED_DECISION_FIELDS,
  IBaseFailureResponse,
} from "../../models";

const errorReducer = (
  param: IContentDecisionInput
): ((accumulator: string[], currentValue: string) => string[]) => (
  accumulator: string[],
  currentValue: string
): string[] => {
  if (!param[currentValue]) {
    return [...accumulator, `empty-${currentValue}`];
  }
  return accumulator;
};

export const recordDecisionOnContent = async (
  param: IContentDecisionInput,
  context: Context
): Promise<IContentDecisionResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  const errorTxt = REQUIRED_DECISION_FIELDS.reduce(errorReducer(param), []);
  if (errorTxt.length > 0) {
    return {
      status: STATUS.FAILURE,
      message: "record decision on content fail",
      errorCode: "missing-fields",
      errorData: errorTxt,
    };
  }

  const { contentId, levelId } = param;
  if (!Types.ObjectId.isValid(contentId)) {
    return {
      status: STATUS.FAILURE,
      message: "record decision on content fail",
      errorCode: "invalid-content-id",
    };
  }

  if (!Types.ObjectId.isValid(levelId)) {
    return {
      status: STATUS.FAILURE,
      message: "Invalid levelId provided",
      errorCode: "invalid-content-id",
    };
  }

  if (param.regionId) {
    if (!Types.ObjectId.isValid(param.regionId)) {
      return {
        status: STATUS.FAILURE,
        message: "Invalid levelId provided",
        errorCode: "invalid-region-id",
      };
    }
  }

  const content = await Content.findById(contentId);
  if (isEmpty(content)) {
    return {
      status: STATUS.FAILURE,
      message: "record decision on content fail",
      errorCode: "empty-level-id",
    };
  }

  const levelContent = await Content.findById(levelId);
  if (isEmpty(levelContent)) {
    return {
      status: STATUS.FAILURE,
      message: "Non exist levelId provided",
      errorCode: "empty-level-id",
    };
  }

  if (levelContent) {
    const { inputTypeId } = levelContent.toObject();
    const inputType = await InputType.findById(inputTypeId);

    if (isEmpty(inputType)) {
      return {
        status: STATUS.FAILURE,
        message: "levelId which does not have inputType provided",
        errorCode: "invalid-content-level-id",
      };
    }

    if (inputType) {
      const inputTypeName = inputType.toObject().name;
      if (inputTypeName !== "level") {
        return {
          status: STATUS.FAILURE,
          message: "levelId which does not have levels inputType provided",
          errorCode: "invalid-content-level-id",
        };
      }
    }
  }

  try {
    const contentDecision = await ContentDecision.create(param);
    return {
      data: contentDecision,
      status: STATUS.SUCCESS,
    };
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: "record decision on content fail",
      errorCode: "database-connection-fail",
      errorData: [err.message],
    };
  }
};
