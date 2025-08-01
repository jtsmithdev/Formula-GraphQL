import mongoose, { Document, Schema, Query, Model } from "mongoose";
import bcrypt from "bcrypt";
import { IBaseSuccessResponse } from "./common";

export interface IUser extends Document {
  _id: string;
  name: string;
  username: string;
  password: string;
  roleId: string;
  comparePassword(password: string): Promise<boolean>;
  toJSON(): IUser;
}

export interface IUserSuccessResponse extends IBaseSuccessResponse {
  data: IUser;
}

const userSchema: Schema<IUser> = new Schema({
  name: { type: String },
  username: { type: String, required: true },
  password: { type: String, required: true },
  roleId: String,
});

userSchema.pre<IUser>("save", async function(this: IUser, next: (error?: Error) => void) {
  // eslint-disable-next-line @typescript-eslint/no-this-alias
  const user: IUser = this;

  // http://devsmash.com/blog/password-authentication-with-mongoose-and-bcrypt
  // Only hash the password if it has been modified (or is new).
  if (!user.isModified("password")) return next();
  const hash = await generateSalt(user.password);
  if (hash) {
    user.password = hash;
  }
  return next();
});

const generateSalt = async (password: string): Promise<string> => {
  // generate a salt
  try {
    const salt = await bcrypt.genSalt(10);
    // Hash the password using our new salt.
    return await bcrypt.hash(password, salt);
  } catch (error) {
    // ignore.
  }
  return "";
};

const userUpdate = async function(this: Query<IUser>, next: (error?: Error) => void): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-this-alias
  const user: Query<IUser> = this;

  // http://devsmash.com/blog/password-authentication-with-mongoose-and-bcrypt
  // Only hash the password if it has been modified (or is new).
  const update = user.getUpdate();
  if (!update.password) return next();
  const hash = await generateSalt(update.password);
  if (hash) {
    update.password = hash;
  }
  return next();
};

userSchema.pre("updateOne", userUpdate);
userSchema.pre("findOneAndUpdate", userUpdate);

userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  // eslint-disable-next-line @typescript-eslint/no-this-alias
  return await bcrypt.compare(candidatePassword, this.password);
};

interface JSONStringObject {
  [key: string]: string;
}

userSchema.methods.toJSON = function(): IUser {
  // eslint-disable-next-line @typescript-eslint/no-this-alias
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export const User: Model<IUser> = mongoose.model<IUser>("users", userSchema);
