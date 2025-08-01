import { ApolloServer } from "apollo-server-express";
import { createTestClient, TestQuery } from "apollo-server-integration-testing";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import schema from "../schema";
import { IContent, Role, User, buildContext, Context } from "../models";

import { default as configdata } from "../config/database.json";
import { Config, ConfigData } from "../config.types";

const env = process.env.NODE_ENV || "test";
const config: ConfigData = (configdata as Config)[env];

export const CREATE_INPUT_TYPE = `
  mutation CreateInputType($inputType: CreateInputType!) {
    createInputType(inputType: $inputType) {
      data {
        _id
        name
      }
      status
      message
      errorCode
      errorData
    }
  }
`;

export const CREATE_CONTENT = `
  mutation CreateContent($content: ContentInput!) {
    createContent(content: $content) {
      data {
        _id
        name
        content
        inputTypeId
        language
      }
      status
      message
      errorCode
      errorData
    }
  }
`;

export interface CreateInputTypeResponse {
  data: {
    createInputType: {
      data: {
        _id: string;
        name: string;
      };
      status: string;
      message: string;
      errorCode: string;
      errorData: string[];
    };
  };
}

export interface CreateContentResponse {
  data: {
    createContent: {
      data: IContent;
      status: string;
      message: string;
      errorCode: string;
      errorData: string[];
    };
  };
}

export const makeRandomString = (length: number): string => {
  let result = "";
  const characters = "abcdefghijklmnopqrstuvwxyz";
  const charactersLength = characters.length;

  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
};

const session = {
  user: "idrandom",
  regenerate: (): boolean => false,
  reload: (): boolean => false,
  destroy: (): boolean => false,
  id: "sessionid1",
  save: (): boolean => false,
  touch: (): boolean => false,
  cookie: {
    maxAge: 0,
    originalMaxAge: 0,
    serialize: (): string => "",
    path: "",
    expires: false,
    httpOnly: false,
  },
};

const cookies = {
  [config.cookieNameTermsAccepted]: "true",
};

export const constructTestServer = async (login = true, terms = true): Promise<ApolloServer> => {
  const { user } = await createDefaultSetup();
  if (login) session.user = user;
  const server = new ApolloServer({
    schema,
    context: (state): Context => {
      const { req } = state;
      if (login) req.session = session;
      if (terms) req.cookies = cookies;
      return buildContext({ ...state, req });
    },
  });

  return server;
};

interface TestUserInfo {
  user: string;
  role: string;
}

export const createDefaultSetup = async (): Promise<TestUserInfo> => {
  const role = await Role.create({ name: "creator" });

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash("admin", salt);

  const dbUser = await User.create({
    name: "Test",
    username: "admin",
    password: hash,
    roleId: role._id,
  });

  const user = dbUser.toObject();
  return {
    user: user._id,
    role: role._id,
  };
};

export const connectMongoose = async (dbName: string): Promise<string> => {
  try {
    await mongoose.connect(`mongodb://localhost/${dbName}`, {
      useCreateIndex: true,
      useNewUrlParser: true,
      useUnifiedTopology: true,
      useFindAndModify: false,
    });

    return "database is connected";
  } catch (err) {
    return "database is not connected";
  }
};

export const dropAllCollections = async (): Promise<void> => {
  const collections = (await mongoose.connection.db.listCollections().toArray()).map(
    collection => collection.name
  );
  for (const collectionName of collections) {
    const collection = mongoose.connection.collections[collectionName];
    try {
      await collection.deleteMany({});
      await collection.drop();
    } catch (error) {
      console.log(error.message);
    }
  }
};

export const removeAllCollections = async (): Promise<void> => {
  const collections = Object.keys(mongoose.connection.collections);
  for (const collectionName of collections) {
    const collection = mongoose.connection.collections[collectionName];
    await collection.deleteMany({});
  }
};

export const disconnectMongoose = async (): Promise<void> => {
  try {
    await mongoose.connection.close();
  } catch (err) {
    console.log("disconnect error: ", err.message);
  }
};

export const CreateTestClient = async (): Promise<{ mutate: TestQuery; query: TestQuery }> => {
  const server = await constructTestServer();

  const { mutate, query } = createTestClient({
    apolloServer: server,
    extendMockRequest: {
      headers: {
        cookie: "csrf=blablabla",
        sessionid: "randomstring",
        referer: "",
      },
    },
    extendMockResponse: {
      locals: {
        user: {
          isAuthenticated: false,
        },
      },
    },
  });

  return {
    mutate,
    query,
  };
};
