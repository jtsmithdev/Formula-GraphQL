import { IBaseSuccessResponse } from "./common";

export interface IEquationClassifyInput {
  latex: string;
}

export interface IEquationClassify {
  latex?: string;
  type?: string;
}

export interface IEquationClassifyResponse extends IBaseSuccessResponse {
  data?: IEquationClassify;
}

export interface EquationClassifyApiResponse {
  data: {
    classify: IEquationClassify[];
  };
}
