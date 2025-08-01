import { Types } from "mongoose";
import {
  Context,
  IRegion,
  Region,
  IRegionInput,
  IRegionResponse,
  IRegionQueryInput,
  IRegionQueryResponse,
  IBaseFailureResponse,
  STATUS,
} from "../../models";

export const createRegion = async (
  param: IRegionInput,
  context: Context
): Promise<IRegionResponse | IBaseFailureResponse> => {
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
      message: "create region fail",
      errorCode: "unauthorized",
    };
  }

  if (!param.country) {
    return {
      status: STATUS.FAILURE,
      message: "create region fail",
      errorCode: "missing-fields",
      errorData: ["country"],
    };
  }

  try {
    const dbRegion: IRegion = await Region.create(param);
    const region: IRegion = dbRegion.toObject();
    return {
      data: region,
      status: STATUS.SUCCESS,
    };
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: "create region fail",
      errorCode: "database-connection-fail",
      errorData: [err.message],
    };
  }
};

export const updateRegion = async (
  param: IRegionInput,
  context: Context
): Promise<IRegionResponse | IBaseFailureResponse> => {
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
      message: "update region fail",
      errorCode: "unauthorized",
    };
  }

  if (!param._id) {
    return {
      status: STATUS.FAILURE,
      message: "update region fail",
      errorCode: "missing-object-id",
    };
  }

  if (!Types.ObjectId.isValid(param._id)) {
    return {
      status: STATUS.FAILURE,
      message: "update region fail",
      errorCode: "invalid-object-id",
    };
  }

  try {
    const dbRegion: IRegion | null = await Region.findByIdAndUpdate({ _id: param._id }, param, { new: true });
    if (!dbRegion) {
      return {
        status: STATUS.FAILURE,
        message: "update region fail",
        errorCode: "empty-region",
      };
    }

    const region: IRegion = dbRegion.toObject();
    return {
      data: region,
      status: STATUS.SUCCESS,
    };
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: "update region fail",
      errorCode: "database-connection-fail",
      errorData: [err.message],
    };
  }
};

export const findRegion = async (
  param: IRegionQueryInput,
  context: Context
): Promise<IRegionQueryResponse | IBaseFailureResponse> => {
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
        message: "find region fail",
        errorCode: "invalid-object-id",
      };
    }
  }

  try {
    const regions: IRegion[] = await Region.find({ ...param, archived: { $ne: true } }).exec();
    return {
      data: regions,
      status: STATUS.SUCCESS,
    };
  } catch (err) {
    return {
      status: STATUS.FAILURE,
      message: "find region fail",
      errorCode: "database-connection-fail",
      errorData: [err.message],
    };
  }
};
