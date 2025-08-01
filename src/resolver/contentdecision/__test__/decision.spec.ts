import { TestQuery } from "apollo-server-integration-testing";

import {
  connectMongoose,
  dropAllCollections,
  removeAllCollections,
  disconnectMongoose,
  CreateTestClient,
  makeRandomString,
  CreateContentResponse,
  CreateInputTypeResponse,
  CREATE_CONTENT,
  CREATE_INPUT_TYPE,
} from "../../../__test__/utils";

const dbName = "decision_test";

const RECORD_DECISION = `
  mutation RecordDecisionOnContent($decision: ContentDecisionInput!) {
    recordDecisionOnContent(decision: $decision) {
      data {
        _id
        contentId
        decision
        levelId
        formulaocr
        language
      }
      status
      message
      errorCode
      errorData
    }
  }
`;

interface RecordDecisionResponse {
  data: {
    recordDecisionOnContent: {
      data: {
        _id: string;
        contentId: string;
        decision: string;
        levelId: string;
        formulaocr: string;
        language: string;
      };
      status: string;
      message: string;
      errorCode: string;
      errorData: string[];
    };
  };
}

let mutate: TestQuery;
let inputTypeId: string;
let levelInputTypeId: string;
let contentId: string;
let levelContentId: string;

describe("Record decision on Content", () => {
  beforeAll(async () => {
    await connectMongoose(dbName);
  });

  beforeEach(async () => {
    mutate = (await CreateTestClient()).mutate;

    const inputType: CreateInputTypeResponse = await mutate(CREATE_INPUT_TYPE, {
      variables: {
        inputType: {
          name: makeRandomString(4),
        },
      },
    });
    inputTypeId = inputType.data.createInputType.data._id;

    // create normal content
    const contentInput = {
      inputTypeId,
      name: "name",
      content: "content",
      language: "en",
      summary: "summary",
    };
    const content: CreateContentResponse = await mutate(CREATE_CONTENT, {
      variables: {
        content: contentInput,
      },
    });
    contentId = content.data.createContent.data._id;

    const levelInputType: CreateInputTypeResponse = await mutate(CREATE_INPUT_TYPE, {
      variables: {
        inputType: {
          name: "level",
        },
      },
    });
    levelInputTypeId = levelInputType.data.createInputType.data._id;

    const levelContent: CreateContentResponse = await mutate(CREATE_CONTENT, {
      variables: {
        content: {
          inputTypeId: levelInputTypeId,
          name: "level content",
          content: "level content",
          language: "en",
          summary: "level summary",
        },
      },
    });
    levelContentId = levelContent.data.createContent.data._id;
  });

  afterEach(async () => {
    await removeAllCollections();
  });

  afterAll(async done => {
    await dropAllCollections();
    await disconnectMongoose();
    done();
  });

  it("record decision", async () => {
    const recordDecision1 = {
      contentId,
      decision: "yes",
      levelId: levelContentId,
      formulaocr: "3 + 4",
      language: "en",
    };
    const res1: RecordDecisionResponse = await mutate(RECORD_DECISION, {
      variables: {
        decision: recordDecision1,
      },
    });
    const { decision, formulaocr, language } = res1.data.recordDecisionOnContent.data;
    expect(decision).toEqual("yes");
    expect(formulaocr).toEqual("3 + 4");
    expect(language).toEqual("en");

    const recordDecision2 = {
      contentId,
      decision: "no",
      levelId: levelContentId,
      formulaocr: "3 + 4",
      language: "en",
    };
    const res2: RecordDecisionResponse = await mutate(RECORD_DECISION, {
      variables: {
        decision: recordDecision2,
      },
    });
    const decisionRes = res2.data.recordDecisionOnContent.data.decision;
    expect(decisionRes).toEqual("no");
  });

  it("record decision with invalid levelId", async () => {
    // test creating content with incorrect levelId
    const recordDecision = {
      contentId,
      decision: "yes",
      levelId: contentId,
      formulaocr: "3 + 4",
      language: "en",
    };
    const res: RecordDecisionResponse = await mutate(RECORD_DECISION, {
      variables: {
        decision: recordDecision,
      },
    });
    const { message, errorCode } = res.data.recordDecisionOnContent;
    expect(message).toEqual("levelId which does not have levels inputType provided");
    expect(errorCode).toEqual("invalid-content-level-id");
  });
});
