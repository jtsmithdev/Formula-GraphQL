import mongoose, { Schema, Model, Document } from "mongoose";
import { IBaseSuccessResponse, IBaseFailureResponse } from "./common";

export interface IFormulaOcrInput {
  location: string;
}

export interface IFormulaOcrResult extends Document {
  _id: string;
  location?: string;
  latex?: string;
  errorCode?: string;
  errorData?: string;
}

const formulaOcrResultSchema: Schema<IFormulaOcrResult> = new Schema({
  location: String,
  latex: String,
  errorCode: String,
  errorData: String,
});

export const FormulaOcrResult: Model<IFormulaOcrResult> = mongoose.model(
  "formulaocr",
  formulaOcrResultSchema
);

export interface IFormulaOcrResponse extends IBaseSuccessResponse {
  data: IFormulaOcrResult;
}

export interface IMathPixOcrHeader {
  "content-type": string;
  // eslint-disable-next-line camelcase
  app_id: string;
  // eslint-disable-next-line camelcase
  app_key: string;
}

export interface IMathPixOcrBody {
  src?: string;
  ocr?: string[];
  // eslint-disable-next-line camelcase
  skip_recrop?: boolean;
  formats?: string[];
}

export interface FormulaOcrApiError {
  id: string;
  // eslint-disable-next-line camelcase
  error_info: string;
  message: string;
}

export interface FormulaOcrApiResponse {
  data?: {
    error?: string;
    // eslint-disable-next-line camelcase
    latex_normal?: string;
    // eslint-disable-next-line camelcase
    error_info?: FormulaOcrApiError;
  };
  error?: IBaseFailureResponse;
}
