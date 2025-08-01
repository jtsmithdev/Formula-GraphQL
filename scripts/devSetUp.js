const { createHttpLink } = require("apollo-link-http");
const { InMemoryCache } = require("apollo-cache-inmemory");
const { ApolloClient } = require("apollo-client");
const gql = require("graphql-tag");
const nodeFetch = require("node-fetch");
const fetch = require("fetch-cookie")(nodeFetch);

const mongoose = require("mongoose");

const config = require("../src/config/database.json").dev;
const { preSetupDb } = require("./devSchema");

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
  .then(() => console.log("Database Connected Successfully"))
  .catch(err => console.error(JSON.stringify(err, null, 2)));

const port = config.port || 3001;

// Connect to server.
const httpLink = createHttpLink({
  uri: `http://localhost:${port}/graphql`,
  credentials: "include",
  fetch,
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});

// Sample data.

// School levels.
const levelType = {
  name: "level",
};

const categoryType = {
  name: "category",
};

// Categories
const Categories = [
  {
    name: "algebra",
    summary: "Algebra",
    content: "Algebra",
    language: "en-US",
  },
  {
    name: "calculus",
    summary: "Calculus",
    content: "Calculus is the study of the derivative",
    language: "en-US",
  },
  {
    name: "algebra",
    summary: "Álgebra",
    content: "Álgebra",
    language: "es-es",
  },
  {
    name: "calculus",
    summary: "Cálculo",
    content: "El cálculo es el estudio de la derivada.",
    language: "es-es",
  },
];

const degreeType = {
  name: "degree",
};

// Categories
const Degrees = [
  {
    name: "Biology",
    summary: "Biology",
    content: "Biology",
    language: "en-US",
  },
  {
    name: "Bio Technology",
    summary: "Bio Technology",
    content: "Bio Technology",
    language: "en-US",
  },
  {
    name: "Bio Science",
    summary: "Bio Science",
    content: "Bio Science",
    language: "en-US",
  },
  {
    name: "Business",
    summary: "Business",
    content: "Business",
    language: "en-US",
  },
  {
    name: "Computer Science",
    summary: "Computer Science",
    content: "Computer Science",
    language: "en-US",
  },
  {
    name: "Biology",
    summary: "Biología",
    content: "Biología",
    language: "es-es",
  },
  {
    name: "Bio Technology",
    summary: "Bio tecnología",
    content: "Bio tecnología",
    language: "es-es",
  },
  {
    name: "Bio Science",
    summary: "Bio ciencia",
    content: "Bio ciencia",
    language: "es-es",
  },
  {
    name: "Business",
    summary: "Negocio",
    content: "Negocio",
    language: "es-es",
  },
  {
    name: "Computer Science",
    summary: "Ciencias de la Computación",
    content: "Ciencias de la Computación",
    language: "es-es",
  },
];

const EnglishContentNames = [
  { name: "elementary", summary: "Elementary", content: "Elementary", language: "en-US" },
  { name: "highschool", summary: "High School", content: "High School", language: "en-US" },
  { name: "college", summary: "College", content: "College", language: "en-US" },
  { name: "university", summary: "University", content: "University", language: "en-US" },
];

const SpanishContentNames = [
  { name: "elementary", summary: "Elemental", content: "Elemental", language: "es-es" },
  { name: "highschool", summary: "Escuela secundaria", content: "Escuela secundaria", language: "es-es" },
  { name: "college", summary: "Universidad", content: "Universidad", language: "es-es" },
  { name: "university", summary: "Universidad", content: "Universidad", language: "es-es" },
];

const definitionType = {
  name: "definition",
};

// Content
const Definitions = [
  {
    name: "Simple",
    summary: "Simple Equations",
    content:
      "Simple equations are in the form of 1 + 1, 2*2. <iframe width=\"560\" height=\"315\" src=\"https://www.youtube.com/embed/mkggXE5e2yk\" frameborder=\"0\" allow=\"accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture\" allowfullscreen></iframe> <video videoId=\"mkggXE5e2yk\" ></video>The following are not simple \\(x^2\\) \\(\\sum\\limits_{i=1}^n i^2 = \\frac{n(n+1)(2n+1)}{6}\\)",
    language: "en-US",
  },
  {
    name: "Help",
    summary: "How To Scan",
    content:
      "Help instructions on how to scan. <iframe width=\"560\" height=\"315\" src=\"https://www.youtube.com/embed/mkggXE5e2yk\" frameborder=\"0\" allow=\"accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture\" allowfullscreen></iframe> <video videoId=\"mkggXE5e2yk\" ></video> The following are not simple \\(x^2\\) \\(\\sum\\limits_{i=1}^n i^2 = \\frac{n(n+1)(2n+1)}{6}\\)",
    language: "en-US",
  },
  {
    name: "Linear Equation for degree one",
    summary: "Linear Equations",
    content: "Linear Equation for degree one are in the form of x + 10 = 0",
    language: "en-US",
  },
  {
    name: "Simple",
    summary: "Las ecuaciones simples tienen",
    content: "Las ecuaciones simples tienen la forma de 1 + 1, 2 * 2 o 10/5",
    language: "es-es",
  },
  {
    name: "Linear Equation for degree one",
    summary: "La ecuación lineal para el primer grado",
    content: "La ecuación lineal para el primer grado tiene la forma de x + 10 = 0",
    language: "es-es",
  },
  {
    name: "Help",
    summary: "How To Scan",
    content:
      "Help instructions on how to scan. <iframe width=\"560\" height=\"315\" src=\"https://www.youtube.com/embed/mkggXE5e2yk\" frameborder=\"0\" allow=\"accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture\" allowfullscreen></iframe> <video videoId=\"mkggXE5e2yk\" ></video> The following are not simple \\(x^2\\) \\(\\sum\\limits_{i=1}^n i^2 = \\frac{n(n+1)(2n+1)}{6}\\)",
    language: "es-es",
  },
];

// Method on how to do something.
const methodType = {
  name: "method",
};

const Methods = [
  {
    name: "Simple",
    language: "en-US",
    methods: [
      {
        name: "addition",
        summary: "How to add",
        content: "To add count your fingers",
        language: "en-US",
      },
      {
        name: "multiply",
        summary: "How to multiply",
        content: "Add the number many times",
        language: "en-US",
      },
      {
        name: "divide",
        summary: "How to divide",
        content: "Minus the number many times",
        language: "en-US",
      },
    ],
  },
  {
    name: "Linear Equation for degree one",
    language: "en-US",
    methods: [
      {
        name: "graphing",
        summary: "How to graph a formula",
        content: "Draw a chart",
        language: "en-US",
      },
      {
        name: "solve",
        summary: "How to solve",
        content: "Move values to one side of the equation",
        language: "en-US",
      },
    ],
  },
];

const SET_TERMS_ACCEPTED = gql`
  mutation SetTermsAccepted {
    setTermsAccepted(term: { accept: true }) {
      data {
        accept
      }
      status
      message
      errorCode
      errorData
    }
  }
`;

const LOGIN_USER = gql`
  mutation LoginUser($user: UserInput!) {
    loginUser(user: $user) {
      _id
      name
    }
  }
`;

// Queries to create content.
const CREATE_INPUT_TYPE = gql`
  mutation createInputType($inputType: CreateInputType!) {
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

const CREATE_CONTENT = gql`
  mutation createContent($content: ContentInput!) {
    createContent(content: $content) {
      data {
        _id
        inputTypeId
        name
        language
        content
      }
      status
      message
      errorCode
      errorData
    }
  }
`;

const FIND_CONTENT = gql`
  query findContent($param: ContentQueryInput!) {
    findContent(param: $param) {
      data {
        _id
        inputTypeId
        name
        language
        content
      }
      status
      message
      errorCode
    }
  }
`;

const UPDATE_CONTENT = gql`
  mutation($content: ContentUpdateInput!) {
    updateContent(content: $content) {
      data {
        _id
        name
        inputTypeId
        content
        language
        summary
        relatedContents
      }
      status
      message
      errorCode
      errorData
    }
  }
`;

(async function init() {
  // create role, user and log user in
  const user = await preSetupDb();
  await client.mutate({ mutation: SET_TERMS_ACCEPTED });

  await client.mutate({
    mutation: LOGIN_USER,
    variables: { user },
  });

  const createType = async inputType => {
    try {
      const result = await client.mutate({
        mutation: CREATE_INPUT_TYPE,
        variables: { inputType: inputType },
      });
      const {
        data: {
          createInputType: { data, status, errorCode },
        },
      } = result;
      if (status === "failure") {
        console.log("Delete all content from your test database before beginning", errorCode);
        process.exit();
      }
      return data;
    } catch (error) {
      console.error("creating type error", JSON.stringify(error, null, 4));
    }
    return null;
  };

  const createContent = async ({ name, content, language, summary }, inputTypeId) => {
    try {
      return await client.mutate({
        mutation: CREATE_CONTENT,
        variables: {
          content: {
            inputTypeId,
            name,
            content,
            language,
            summary,
          },
        },
      });
    } catch (error) {
      console.error("createContent error", JSON.stringify(error, null, 4));
    }
  };

  const findContent = async param => {
    try {
      return await client.query({
        query: FIND_CONTENT,
        variables: {
          param,
        },
      });
    } catch (error) {
      console.error("findContent error", JSON.stringify(error, null, 4));
    }
  };

  const updateContent = async ({ _id, name, content, language, summary, relatedContents }, inputTypeId) =>
    await client.mutate({
      mutation: UPDATE_CONTENT,
      variables: {
        content: {
          _id,
          inputTypeId,
          name,
          content,
          language,
          summary,
          relatedContents,
        },
      },
    });

  const levelTypeData = await createType(levelType);

  try {
    const levels = [...SpanishContentNames, ...EnglishContentNames].map(item =>
      createContent(item, levelTypeData._id)
    );
    await Promise.all(levels).catch(error => {
      console.error("Adding levels content error ", error);
    });
  } catch (err) {
    console.error("creating levels error: ", err.message);
  }

  const degreeTypeData = await createType(degreeType);
  try {
    const content = Degrees.map(item => createContent(item, degreeTypeData._id));
    await Promise.all(content)
      .catch(error => {
        console.error("Adding categories error ", error);
      })
      .then(result => {
        result.forEach(content => {
          if (content.data.createContent.status !== "success") {
            throw new Error("adding categories");
          }
        });
      });
  } catch (err) {
    console.error("creating sample content error: ", err.message);
  }

  const categoryTypeData = await createType(categoryType);
  try {
    const content = Categories.map(item => createContent(item, categoryTypeData._id));
    await Promise.all(content)
      .catch(error => {
        console.error("Adding categories error ", error);
      })
      .then(result => {
        result.forEach(content => {
          if (content.data.createContent.status !== "success") {
            throw new Error("adding categories");
          }
        });
      });
  } catch (err) {
    console.error("creating sample content error: ", err.message);
  }

  const definitionTypeData = await createType(definitionType);
  try {
    const content = Definitions.map(item => createContent(item, definitionTypeData._id));
    await Promise.all(content)
      .catch(error => {
        console.error("Adding definitions error ", error);
      })
      .then(result => {
        result.forEach(content => {
          if (content.data.createContent.status !== "success") {
            throw new Error("adding content");
          }
        });
      });
  } catch (err) {
    console.error("creating sample content error: ", err.message);
  }

  const addMethod = async ({ name, language, methods }) => {
    try {
      const results = await findContent({ name, inputTypeId: definitionTypeData._id, language });
      const {
        data: {
          findContent: { data },
        },
      } = results;
      const content = data[0];
      content.relatedContents = await Promise.all(
        methods.map(async item => {
          try {
            const method = await createContent(item, definitionTypeData._id);
            return method.data.createContent.data._id;
          } catch (error) {
            console.error(`error adding name ${name} method ${item.name}`, error);
          }
        })
      ).catch(error => {
        console.error(`error adding name ${name}`, JSON.stringify(error));
      });
      const result = await updateContent(content);
      if (result.data.updateContent.status !== "success") {
        console.error("Adding error", JSON.stringify(content, null, 4), JSON.stringify(result, null, 4));
        throw new Error("adding method");
      }
      return result;
    } catch (error) {
      console.error("error adding name", JSON.stringify(error, null, 4));
    }
  };

  const methodTypeData = await createType(methodType);
  try {
    const methods = Methods.map(addMethod);
    await Promise.all(methods).catch(error => {
      console.error("Adding method error ", error);
    });
  } catch (err) {
    console.error("creating sample methods error: ", err.message);
  }

  mongoose.connection.close();
})();
