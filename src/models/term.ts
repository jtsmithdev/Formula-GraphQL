import { IBaseSuccessResponse } from "./common";

export interface ITerm {
  accept: boolean;
}

export interface ITermResponse extends IBaseSuccessResponse {
  data: ITerm;
}
