import { Context, ITerm, ITermResponse, IBaseFailureResponse, STATUS } from "../../models";

export const setCookie = (context: Context, term: ITerm): ITermResponse | IBaseFailureResponse => {
  try {
    context.setCookie(term.accept);
  } catch (e) {
    return {
      status: STATUS.FAILURE,
      message: "Internal server error",
      errorCode: "unknown",
      errorData: [e.message] || ["unknown"],
    };
  }

  return {
    status: STATUS.SUCCESS,
    data: { accept: term.accept },
  };
};
