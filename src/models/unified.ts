import { IFile, IUploadResponse } from "./upload";
import { IBaseSuccessResponse } from "./common";
import { IContent } from "./content";
import { FormulaOcrApiResponse } from "./formulaocr";
import { EquationClassifyApiResponse } from "./equationtype";

export interface IUnifiedQueryInput {
  img: Promise<IFile>;
  regionId: string;
  language: string;
}

export interface IUnifiedQueryResponse extends IBaseSuccessResponse {
  data?: IContent[];
}

export enum UNIFIED_QUERY_STEP {
  UPLOAD = "upload",
  CONVERT = "convert",
  CLASSIFY = "classify",
  FIND = "FIND",
}

export type UnifiedQueryStepResponse =
  | IUploadResponse
  | FormulaOcrApiResponse
  | EquationClassifyApiResponse
  | IContent[];

export interface IUnifiedQueryStepError extends Error {
  type: UNIFIED_QUERY_STEP;
}
