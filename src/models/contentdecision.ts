import mongoose, { Document, Schema, Model } from "mongoose";
import { IBaseSuccessResponse } from "./common";

export const REQUIRED_DECISION_FIELDS = ["contentId", "decision", "formulaocr", "language"];

export interface IContentDecision extends Document {
  _id: string;
  contentId: string;
  decision: string;
  levelId: string;
  regionId: string;
  formulaocr: string;
  language: string;
}

export interface IContentDecisionInput {
  [key: string]: IContentDecisionInput[keyof IContentDecisionInput];
  contentId: string;
  decision: string;
  levelId: string;
  regionId: string;
  formulaocr: string;
  language: string;
}

export interface IContentDecisionResponse extends IBaseSuccessResponse {
  data?: IContentDecision;
}

const contentDecisionSchema: Schema<IContentDecision> = new Schema({
  contentId: String,
  decision: String,
  levelId: String,
  regionId: String,
  formulaocr: String,
  language: String,
});

export const ContentDecision: Model<IContentDecision> = mongoose.model<IContentDecision>(
  "content_decisions",
  contentDecisionSchema
);
