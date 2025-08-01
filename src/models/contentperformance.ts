import { IContent } from "./content";
import { IBaseSuccessResponse } from "./common";

export const LIMIT_QUERY_NUMBER = 100;

export interface IContentPerformanceQueryInput {
  ratioLow?: number;
  ratioHigh?: number;
  limit?: number;
  contents?: string[];
}

export interface IContentPerformanceQuery {
  content: IContent | null;
  ratio: number;
  countOfYes: number;
  countOfNo: number;
}

export interface IContentPerformanceQueryResponse extends IBaseSuccessResponse {
  data?: IContentPerformanceQuery[];
}
