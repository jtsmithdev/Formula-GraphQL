import { Types } from "mongoose";
import { isEmpty } from "lodash";

import {
  STATUS,
  LIMIT_QUERY_NUMBER,
  Context,
  Content,
  ContentDecision,
  IContentPerformanceQuery,
  IContentPerformanceQueryInput,
  IContentPerformanceQueryResponse,
  IBaseFailureResponse,
} from "../../models";

// accumulator type must be Promise
const validCheckReducer = async (accumulator: Promise<string[]>, currentValue: string): Promise<string[]> => {
  const checkTxt = await checkContent(currentValue);
  const acc = await accumulator;
  if (checkTxt !== "valid") {
    return Promise.resolve([...acc, `${checkTxt}-${currentValue}`]);
  }

  return accumulator;
};

const checkContent = async (_id: string): Promise<string> => {
  if (!Types.ObjectId.isValid(_id)) {
    return "invalid";
  }

  const content = await Content.findById(_id);
  if (isEmpty(content)) {
    return "empty";
  }

  return "valid";
};

const getContentRatio = async (_id: string): Promise<IContentPerformanceQuery> => {
  let countOfYes = 0;
  let countOfNo = 0;

  const content = await Content.findById(_id);
  const decisions = await ContentDecision.find({ contentId: _id });

  for (const decision of decisions) {
    if (decision.decision === "yes") {
      countOfYes++;
    }
    if (decision.decision === "no") {
      countOfNo++;
    }
  }

  // FIXME: ratio value when the countOfNo is 0
  const ratio = countOfNo !== 0 ? countOfYes / countOfNo : 100000;

  return {
    content,
    ratio,
    countOfYes,
    countOfNo,
  };
};

const sortByRatio = (d1: IContentPerformanceQuery, d2: IContentPerformanceQuery): number => {
  if (d1.ratio && d2.ratio) {
    return d1.ratio > d2.ratio ? 1 : -1;
  } else {
    return 0;
  }
};

const getContentByRatio = (
  contents: IContentPerformanceQuery[],
  ratio: number,
  category: string
): IContentPerformanceQuery[] =>
  category === "high" ? contents.filter(co => co.ratio <= ratio) : contents.filter(co => co.ratio >= ratio);

export const queryContentPerformance = async (
  param: IContentPerformanceQueryInput,
  context: Context
): Promise<IContentPerformanceQueryResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      message: "terms not accepted",
      errorCode: "termsNotAccepted",
    };
  }

  const isUserAuthorized = await context.user.hasRole("creator");
  if (!isUserAuthorized) {
    return {
      status: STATUS.FAILURE,
      message: "query content performance fail",
      errorCode: "unauthorized",
    };
  }

  if (!param.limit) {
    param.limit = LIMIT_QUERY_NUMBER;
  }

  if (param.contents && param.contents.length > 0) {
    // reduce init value must be Promise, because array reducer uses async func
    const validationTxt = await param.contents.reduce(validCheckReducer, Promise.resolve([]));
    if (validationTxt.length > 0) {
      return {
        status: STATUS.FAILURE,
        message: "query content performance fail",
        errorCode: "invalid-contents",
        errorData: validationTxt,
      };
    }

    let returnData = [];
    for (const contentId of param.contents) {
      returnData.push(await getContentRatio(contentId));
    }

    returnData.sort(sortByRatio);

    if (param.ratioHigh) {
      returnData = getContentByRatio(returnData, param.ratioHigh, "high");
    }

    if (param.ratioLow) {
      returnData = getContentByRatio(returnData, param.ratioLow, "low");
    }

    return {
      data: returnData,
      status: STATUS.SUCCESS,
    };
  }

  // when list of content object id is not provided
  const contents = await Content.find({})
    .limit(param.limit)
    .exec();

  let resultData = [];
  for (const content of contents) {
    resultData.push(await getContentRatio(content._id));
  }

  resultData.sort(sortByRatio);

  if (param.ratioHigh) {
    resultData = getContentByRatio(resultData, param.ratioHigh, "high");
  }

  if (param.ratioLow) {
    resultData = getContentByRatio(resultData, param.ratioLow, "low");
  }

  return {
    data: resultData,
    status: STATUS.SUCCESS,
  };
};
