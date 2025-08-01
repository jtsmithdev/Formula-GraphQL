import mongoose, { Document, Schema, Model } from "mongoose";

export interface IRole extends Document {
  _id: string;
  name: string;
}

const roleSchema: Schema<IRole> = new Schema({
  name: String,
});

export const Role: Model<IRole> = mongoose.model<IRole>("roles", roleSchema);
