import mongoose from "mongoose";
import {
  User,
  IUser,
  Role,
  IRole,
  IUserSuccessResponse,
  IBaseFailureResponse,
  STATUS,
  Context,
} from "../../models";
import { AuthenticationError } from "apollo-server-core";
import { isEmpty } from "lodash";

export const getMe = async (context: Context): Promise<IUser | null> => {
  if (!context.isTermsAccepted) return null;

  const id = context.session && context.session.user;
  if (id) return await User.findOne({ _id: id });
  throw new AuthenticationError("not_logged_in");
};

export const getUser = async (id: string, context: Context): Promise<IUser | null> => {
  if (!context.isTermsAccepted) return null;

  const isUserAuthorized = await context.user.hasRole("creator");
  if (isUserAuthorized) {
    const user: IUser | null = await User.findOne({ _id: id });
    return user;
  }
  return null;
};

export const getUserList = async (context: Context): Promise<IUser[]> => {
  if (!context.isTermsAccepted) return [];

  const isUserAuthorized = await context.user.hasRole("creator");
  if (isUserAuthorized) {
    return (await User.find()) || [];
  }
  return [];
};

export const roleIdExist = async (_id: string): Promise<IRole | null> => await Role.findOne({ _id });

export const createUser = async (user: IUser, context: Context): Promise<IUser | null> => {
  if (!context.isTermsAccepted) return null;

  const isUserAuthorized = await context.user.hasRole("creator");
  if (isUserAuthorized) {
    if (user.roleId) {
      const exist = await roleIdExist(user.roleId);
      if (isEmpty(exist)) return null;
    }
    return await User.create(user);
  }
  return null;
};

export const updateUser = async (
  user: IUser,
  context: Context
): Promise<IUserSuccessResponse | IBaseFailureResponse> => {
  if (!context.isTermsAccepted) {
    return {
      status: STATUS.FAILURE,
      errorCode: "termsNotAccepted",
      message: "terms not accepted",
    };
  }

  const isUserAuthorized = await context.user.hasRole("creator");
  if (!isUserAuthorized) {
    return {
      status: STATUS.FAILURE,
      errorCode: "notAuthorized",
      message: "Not authorized to make updates",
    };
  }
  if (user.roleId) {
    try {
      const exist = await roleIdExist(user.roleId);
      if (isEmpty(exist)) {
        return {
          status: STATUS.FAILURE,
          errorCode: "invalidRoleId",
          message: "Role id does not exist",
        };
      }
    } catch (error) {
      if (error instanceof mongoose.Error.CastError) {
        return {
          status: STATUS.FAILURE,
          errorCode: "invalidRoleId",
          message: "Role id does not exist 1",
        };
      }
      return {
        status: STATUS.FAILURE,
        errorCode: "unknown",
        message: error.message,
      };
    }
  }
  try {
    const result = await User.findOneAndUpdate({ _id: user._id }, user, { new: true });
    if (!result) {
      return {
        status: STATUS.FAILURE,
        errorCode: "userNotFound",
        message: "user does not exist",
      };
    }
    return {
      status: STATUS.SUCCESS,
      data: result,
    };
  } catch (error) {
    if (error instanceof mongoose.Error.CastError) {
      return {
        status: STATUS.FAILURE,
        errorCode: "userNotFound",
        message: "user does not exist",
      };
    }
    return {
      status: STATUS.FAILURE,
      errorCode: "unknown",
      message: error.message,
    };
  }
};

export const deleteUser = async (_id: string, context: Context): Promise<boolean> => {
  if (!context.isTermsAccepted) return false;

  const isUserAuthorized = await context.user.hasRole("creator");
  if (isUserAuthorized) {
    const result = await User.deleteOne({ _id });
    return Boolean(String(result.ok));
  }
  return false;
};

export const getRole = async (_id: string, context: Context): Promise<IRole | null> => {
  if (!context.isTermsAccepted) return null;

  const isUserAuthorized = await context.user.hasRole("creator");
  if (isUserAuthorized) {
    const role: IRole | null = await Role.findOne({ _id });
    return role;
  }
  return null;
};

export const getRoleList = async (context: Context): Promise<IRole[] | null> => {
  if (!context.isTermsAccepted) return null;

  const isUserAuthorized = await context.user.hasRole("creator");
  if (isUserAuthorized) {
    try {
      const role = await Role.find();
      return role;
    } catch (err) {
      console.error(err, err.message);
    }
  }

  return null;
};

export const createRole = async (role: IRole, context: Context): Promise<IRole | null> => {
  if (!context.isTermsAccepted) return null;

  const isUserAuthorized = await context.user.hasRole("creator");
  if (isUserAuthorized) {
    const dbRole = await Role.create(role);
    return dbRole;
  }
  return null;
};

export const updateRole = async (role: IRole, context: Context): Promise<IRole | null> => {
  if (!context.isTermsAccepted) return null;

  const isUserAuthorized = await context.user.hasRole("creator");
  if (isUserAuthorized) {
    const dbRole = await Role.findOneAndUpdate({ _id: role._id }, role, { new: true });
    return dbRole;
  }
  return null;
};

export const deleteRole = async (_id: string, context: Context): Promise<boolean> => {
  if (!context.isTermsAccepted) return false;

  const isUserAuthorized = await context.user.hasRole("creator");
  if (isUserAuthorized) {
    const result = await Role.deleteOne({ _id });
    return Boolean(String(result.ok));
  }
  return false;
};
