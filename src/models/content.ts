import mongoose, { Document, Schema, Model } from "mongoose";

import { IBaseSuccessResponse } from "./common";

export const REQUIRED_CONTENT_FIELDS = ["inputTypeId", "name", "content"];
export const CONTENT_FIELDS = ["inputTypeId", "name", "language", "summary", "content", "relatedContents"];

export enum ARCHIVED_CODE {
  ARCHIVED_ADMIN = "archived-admin",
  ARCHIVED_OUTDATED = "archived-outdated",
  ARCHIVED_SPAM = "archived-spam",
  ARCHIVED_TOS = "archived-tos",
  ARCHIVED_CGL = "archived-cgl",
}

export interface IContentInput {
  [key: string]: IContentInput[keyof IContentInput];
  _id?: string;
  inputTypeId: string;
  regionId: string;
  name: string;
  language: string;
  summary: string;
  content: string;
  relatedContents?: string[];
  archived: boolean;
  archivedCode?: ARCHIVED_CODE;
  archivedMessage?: string;
  archivedInternalMessage?: string;
}

export interface IContent extends Document {
  _id: string;
  inputTypeId: string;
  regionId: string;
  name: string;
  language: string;
  summary: string;
  content: string;
  relatedContents: string[];
  archived: boolean;
  archivedCode?: ARCHIVED_CODE;
  archivedMessage?: string;
  archivedInternalMessage?: string;
}

export interface IContentResponse extends IBaseSuccessResponse {
  data?: IContent;
}

const contentSchema: Schema<IContent> = new Schema({
  inputTypeId: String,
  regionId: String,
  name: String,
  language: {
    type: String,
    maxlength: 6,
  },
  summary: String,
  content: String,
  relatedContents: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "contents",
    },
  ],
  archived: { type: mongoose.Schema.Types.Boolean },
  archivedCode: { type: mongoose.Schema.Types.String, required: false },
  archivedMessage: { type: mongoose.Schema.Types.String, required: false },
  archivedInternalMessage: { type: mongoose.Schema.Types.String, required: false },
});

export const Content: Model<IContent> = mongoose.model<IContent>("contents", contentSchema);

export interface IInputTypeResponse extends IBaseSuccessResponse {
  data: IInputType;
}

export interface IInputType extends Document {
  _id: string;
  name?: string;
}

const inputTypeSchema: Schema<IInputType> = new Schema({
  name: {
    type: String,
    unique: true,
    index: true,
  },
});

export const InputType: Model<IInputType> = mongoose.model<IInputType>("input_types", inputTypeSchema);

export interface IContentQueryInput {
  _id?: string;
  inputTypeId?: string;
  regionId?: string;
  language?: string;
}

export interface IContentQueryResponse extends IBaseSuccessResponse {
  data?: IContent[];
}

export interface IInputTypeQueryInput {
  _id?: string;
  name?: string;
}

export interface IInputTypeQueryResponse extends IBaseSuccessResponse {
  data?: IInputType[];
}
