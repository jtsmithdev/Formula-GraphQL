interface ExtendedMongooseConnectionOptions {
  dbName?: string;
}

export interface Config {
  [key: string]: ConfigData;
}

export interface MongoDBConfig {
  url: string;
  options?: ExtendedMongooseConnectionOptions;
}

export interface SessionConfig {
  secret: string;
}

export interface S3Config {
  ID: string;
  SECRET: string;
  BUCKET_NAME: string;
}

export interface EquationClassify {
  url: string;
}

export interface MathPixApiConfig {
  url: string;
  // eslint-disable-next-line camelcase
  app_id: string;
  // eslint-disable-next-line camelcase
  app_key: string;
}

export interface ConfigData {
  mongodb: MongoDBConfig;
  session: SessionConfig;
  s3: S3Config;
  formulaocrapi: MathPixApiConfig;
  equationClassify: EquationClassify;
  cookieNameTermsAccepted: string;
  cors?: string[];
  port?: number;
  playground?: boolean;
}
