import mongoose, { Document, Schema, Model } from "mongoose";

import { IBaseSuccessResponse } from "./common";

export interface IRegionInput {
  _id?: string;
  name: string;
  city: string;
  county: string;
  state: string;
  country: string;
  archived: boolean;
}

export interface IRegionResponse extends IBaseSuccessResponse {
  data?: IRegion;
}

export interface IRegionQueryInput {
  _id?: string;
  name: string;
  country: string;
}

export interface IRegionQueryResponse extends IBaseSuccessResponse {
  data?: IRegion[];
}

export interface IRegion extends Document {
  _id: string;
  name: string;
  city: string;
  county: string;
  state: string;
  country: string;
  archived: boolean;
}

const regionSchema: Schema<IRegion> = new Schema({
  name: { type: mongoose.Schema.Types.String, required: true },
  city: { type: mongoose.Schema.Types.String },
  county: { type: mongoose.Schema.Types.String },
  state: { type: mongoose.Schema.Types.String },
  country: { type: mongoose.Schema.Types.String, required: true },
  archived: { type: mongoose.Schema.Types.Boolean },
});

export const Region: Model<IRegion> = mongoose.model<IRegion>("regions", regionSchema);
