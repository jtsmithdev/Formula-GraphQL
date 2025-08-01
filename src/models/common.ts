export enum STATUS {
  SUCCESS = "success",
  FAILURE = "failure",
}

export interface IBaseSuccessResponse {
  status: STATUS;
}

export interface IBaseFailureResponse {
  status: STATUS;
  message: string;
  errorCode: string;
  errorData?: string[];
}
