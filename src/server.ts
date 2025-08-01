import express from "express";
import { ApolloServer, ApolloServerExpressConfig } from "apollo-server-express";
import depthLimit from "graphql-depth-limit";
import { createServer } from "http";
import compression from "compression";
import cors from "cors";
import schema from "./schema";
import { buildContext } from "./models/context";
import mongoose from "mongoose";
import { default as connectMongoDBSession } from "connect-mongo";
import session, { SessionOptions } from "express-session";
import { CursorShape, Theme } from "@apollographql/graphql-playground-html/dist/render-playground-page";
import { default as configdata } from "./config/database.json";
import { Config, ConfigData } from "./config.types";
import cookieParser from "cookie-parser";

const env = process.env.NODE_ENV || "dev";
const config: ConfigData = (configdata as Config)[env];

mongoose
  .connect(config.mongodb.url, {
    useCreateIndex: true,
    useUnifiedTopology: true,
    useNewUrlParser: true,
    useFindAndModify: false,
    keepAlive: true,
    keepAliveInitialDelay: 300000,
    ...config.mongodb.options,
  })
  .then(() => console.log("Database Connected Successfully!"))
  .catch(err => {
    console.log(err);
  });

const app = express();

const MongoStore = connectMongoDBSession(session);
const store = new MongoStore({ mongooseConnection: mongoose.connection });

// Add sessions to express.
const sessionOptions: SessionOptions = {
  name: "sessionid",
  secret: config.session.secret,
  store,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
  },
};

if (app.get("env") === "production") {
  app.set("trust proxy", 1); // trust first proxy
  const cookie = {
    ...sessionOptions.cookie,
    secure: true,
  };
  sessionOptions.cookie = cookie; // serve secure cookies
}

app.use(cookieParser());
app.use(session(sessionOptions));

const serverConfig: ApolloServerExpressConfig = {
  schema,
  context: buildContext,
  validationRules: [depthLimit(7)],
  playground: false,
};

if (env !== "prod" || config.playground) {
  // All playground settings are needed to be pass for TypeScript to validate. Only request.credentials is charged.
  serverConfig.playground = {
    settings: {
      "general.betaUpdates": false,
      "editor.theme": "dark" as Theme,
      "editor.cursorShape": "line" as CursorShape,
      "editor.reuseHeaders": true,
      "tracing.hideTracingResponse": true,
      "queryPlan.hideQueryPlanResponse": true,
      "editor.fontSize": 14,
      "editor.fontFamily": `'Source Code Pro', 'Consolas', 'Inconsolata', 'Droid Sans Mono', 'Monaco', monospace`,
      "request.credentials": "include",
    },
  };
}

const server = new ApolloServer(serverConfig);
const corsOptions = {
  origin: config.cors || ["http://localhost:3001", "http://localhost:3000"],
  credentials: true,
};
app.use("*", cors(corsOptions));
app.use(compression());
// Disable Apollo server cors and use express cors.
server.applyMiddleware({ app, path: "/graphql", cors: false });
const httpServer = createServer(app);
const port = config.port || 3001;
httpServer.listen({ port }, (): void =>
  console.log(`\n🚀      GraphQL is now running on http://localhost:${port}/graphql`)
);
