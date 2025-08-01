import { Request, Express, Response } from "express";
import { IUser, User } from "./user";
import { IRole, Role } from "./role";
import { default as configdata } from "../config/database.json";
import { Config, ConfigData } from "../config.types";

const env = process.env.NODE_ENV || "dev";
const config: ConfigData = (configdata as Config)[env];

export interface Session extends Express.Session {
  user?: string;
}

export interface IContextUser {
  hasRole: (roleName: string) => Promise<boolean>;
}

export interface Context {
  session?: Session;
  setCookie: (accept: boolean) => void;
  isTermsAccepted: boolean;
  user: IContextUser;
}

interface MockRequest {
  session: {
    user?: string;
    regenerate: () => boolean;
    reload: () => boolean;
    destroy: () => boolean;
    id: string;
    save: () => boolean;
    touch: () => boolean;
    cookie: {
      maxAge: number;
      originalMaxAge: number;
      serialize: () => string;
      path: string;
      expires: boolean;
      httpOnly: boolean;
    };
  };
  cookies: {
    [key: string]: string;
  };
}

interface State {
  req: Request | MockRequest;
  res: Response;
}

const setCookie = (req: Request | MockRequest, res: Response): ((accept: boolean) => void) => (
  accept: boolean
): void => {
  if (accept) {
    res.cookie(config.cookieNameTermsAccepted, accept, { maxAge: 15552000000, httpOnly: true });
  } else {
    res.clearCookie(config.cookieNameTermsAccepted);
  }
};

const checkTermsAccepted = (req: Request | MockRequest): boolean => {
  if (req.cookies[config.cookieNameTermsAccepted] === "true") {
    return true;
  }
  return false;
};

const checkRole = (req: Request | MockRequest): ((roleName: string) => Promise<boolean>) => async (
  roleName: string
): Promise<boolean> => {
  if (req.session && req.session.user) {
    const userId = req.session.user;
    const dbUser: IUser | null = await User.findOne({ _id: userId });

    if (!dbUser) return false;

    const user: IUser = dbUser.toObject();
    const { roleId } = user;
    const dbRole: IRole | null = await Role.findOne({ _id: roleId });

    if (!dbRole) return false;

    const role: IRole = dbRole.toObject();
    return role.name === roleName;
  }
  return false;
};

export const buildContext = (state: State): Context => {
  const { req, res } = state;
  return {
    session: req.session,
    setCookie: setCookie(req, res),
    isTermsAccepted: checkTermsAccepted(req),
    user: {
      hasRole: checkRole(req),
    },
  };
};
