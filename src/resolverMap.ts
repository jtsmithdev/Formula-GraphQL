import { IResolvers } from "graphql-tools";

import {
  Context,
  IUser,
  IRole,
  ITerm,
  IContentInput,
  IContentResponse,
  IInputType,
  IInputTypeResponse,
  IFormulaOcrInput,
  IFormulaOcrResponse,
  IFile,
  IEquationClassifyInput,
  IEquationClassifyResponse,
  IContentDecisionInput,
  IContentDecisionResponse,
  IContent,
  IContentQueryInput,
  IContentQueryResponse,
  IInputTypeQueryInput,
  IInputTypeQueryResponse,
  IContentPerformanceQueryInput,
  IContentPerformanceQueryResponse,
  IRegionInput,
  IRegionResponse,
  IRegionQueryInput,
  IRegionQueryResponse,
  IBaseFailureResponse,
  IUserSuccessResponse,
  ITermResponse,
  IUnifiedQueryInput,
  IUnifiedQueryResponse,
} from "./models";

import {
  loginUser,
  getMe,
  getUser,
  getUserList,
  getRole,
  getRoleList,
  createUser,
  updateUser,
  deleteUser,
  createRole,
  updateRole,
  deleteRole,
} from "./resolver/users";
import {
  createContent,
  updateContent,
  createInputType,
  findContent,
  findInputType,
  getRelatedContents,
} from "./resolver/content";
import { setCookie } from "./resolver/term";
import { uploadImgToS3, S3Location } from "./resolver/upload";
import { classifyEquation } from "./resolver/equationtype";
import { convertImgToLatex } from "./resolver/formulaocr";
import { recordDecisionOnContent } from "./resolver/contentdecision";
import { queryContentPerformance } from "./resolver/contentperformace";
import { createRegion, updateRegion, findRegion } from "./resolver/region";
import { findContentFromImg } from "./resolver/unified";

const resolverMap: IResolvers = {
  Query: {
    me: (_ignore1, _ignore2, context: Context): Promise<IUser | null> => getMe(context),
    user: (_, { _id }: { _id: string }, context: Context): Promise<IUser | null> => getUser(_id, context),
    users: (_ignore1, _ignore2, context: Context): Promise<IUser[] | null> => getUserList(context),
    role: (_, { _id }: { _id: string }, context: Context): Promise<IRole | null> => getRole(_id, context),
    roles: (_ignore1, _ignore2, context: Context): Promise<IRole[] | null> => getRoleList(context),
    findContent: (
      _,
      { param }: { param: IContentQueryInput },
      context: Context
    ): Promise<IContentQueryResponse | IBaseFailureResponse> => findContent(param, context),
    findInputType: (
      _,
      { param }: { param: IInputTypeQueryInput },
      context: Context
    ): Promise<IInputTypeQueryResponse | IBaseFailureResponse> => findInputType(param, context),
    queryContentPerformance: (
      _ignore1,
      { param }: { param: IContentPerformanceQueryInput },
      context: Context
    ): Promise<IContentPerformanceQueryResponse | IBaseFailureResponse> =>
      queryContentPerformance(param, context),
    findRegion: (
      _ignore,
      { param }: { param: IRegionQueryInput },
      context: Context
    ): Promise<IRegionQueryResponse | IBaseFailureResponse> => findRegion(param, context),
    findContentFromImg: (
      _ignore,
      { param }: { param: IUnifiedQueryInput },
      context: Context
    ): Promise<IUnifiedQueryResponse | IBaseFailureResponse> => findContentFromImg(context, param),
  },
  Mutation: {
    loginUser: (_, { user }: { user: IUser }, context: Context): Promise<IUser> => loginUser(context, user),
    createUser: (_, { user }: { user: IUser }, context: Context): Promise<IUser | null> =>
      createUser(user, context),
    updateUser: (
      _,
      { user }: { user: IUser },
      context: Context
    ): Promise<IUserSuccessResponse | IBaseFailureResponse> => updateUser(user, context),
    deleteUser: (_, { _id }: { _id: string }, context: Context): Promise<boolean> => deleteUser(_id, context),
    createRole: (_, { role }: { role: IRole }, context: Context): Promise<IRole | null> =>
      createRole(role, context),
    updateRole: (_, { role }: { role: IRole }, context: Context): Promise<IRole | null> =>
      updateRole(role, context),
    deleteRole: (_, { _id }: { _id: string }, context: Context): Promise<boolean> => deleteRole(_id, context),
    setTermsAccepted: (
      _,
      { term }: { term: ITerm },
      context: Context
    ): ITermResponse | IBaseFailureResponse => setCookie(context, term),
    uploadImgToS3: async (
      _,
      { file }: { file: Promise<IFile> },
      context: Context
    ): Promise<S3Location | IBaseFailureResponse> => await uploadImgToS3(context, file),
    classifyEquation: async (
      _,
      { equation }: { equation: IEquationClassifyInput },
      context: Context
    ): Promise<IEquationClassifyResponse | IBaseFailureResponse> => await classifyEquation(equation, context),
    convertImgToLatex: async (
      _parent: IFormulaOcrResponse,
      { img }: { img: IFormulaOcrInput },
      context: Context
    ): Promise<IFormulaOcrResponse | IBaseFailureResponse> => await convertImgToLatex(img, context),
    createContent: (
      _parent: IContentResponse,
      { content }: { content: IContentInput },
      context: Context
    ): Promise<IContentResponse | IBaseFailureResponse> => createContent(content, context),
    updateContent: (
      _parent: IContentResponse,
      { content }: { content: IContentInput },
      context: Context
    ): Promise<IContentResponse | IBaseFailureResponse> => updateContent(content, context),
    createInputType: (
      _parent: IContentResponse,
      { inputType }: { inputType: IInputType },
      context: Context
    ): Promise<IInputTypeResponse | IBaseFailureResponse> => createInputType(inputType, context),
    recordDecisionOnContent: (
      _parent: IContentDecisionResponse,
      { decision }: { decision: IContentDecisionInput },
      context: Context
    ): Promise<IContentDecisionResponse | IBaseFailureResponse> => recordDecisionOnContent(decision, context),
    createRegion: (
      _ignore,
      { region }: { region: IRegionInput },
      context: Context
    ): Promise<IRegionResponse | IBaseFailureResponse> => createRegion(region, context),
    updateRegion: (
      _ignore,
      { region }: { region: IRegionInput },
      context: Context
    ): Promise<IRegionResponse | IBaseFailureResponse> => updateRegion(region, context),
  },
  User: {
    role: async (parent: IUser, _ignore1, context: Context): Promise<IRole | null> => {
      const { roleId } = parent;
      if (!roleId) return null;
      return await getRole(roleId, context);
    },
  },
  ContentQuery: {
    relatedContents: async (parent: IContent): Promise<IContent[]> => {
      const { relatedContents } = parent;
      return await getRelatedContents(relatedContents);
    },
  },
};

export default resolverMap;
