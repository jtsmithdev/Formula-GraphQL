import { TestQuery } from "apollo-server-integration-testing";

import {
  connectMongoose,
  dropAllCollections,
  removeAllCollections,
  disconnectMongoose,
  CreateTestClient,
  CreateContentResponse,
  CreateInputTypeResponse,
  CREATE_CONTENT,
  CREATE_INPUT_TYPE,
} from "../../../__test__/utils";

import { ARCHIVED_CODE, IContent } from "../../../models";

const FIND_CONTENT = `
  query FindContent($param: ContentQueryInput!) {
    findContent(param: $param) {
      data {
        _id
        name
        content
        language
        inputTypeId
        relatedContents {
          _id
          name
          content
          language
        }
      }
      status
      message
      errorCode
      errorData
    }
  }
`;

const UPDATE_CONTENT = `
  mutation UpdateContent($content: ContentUpdateInput!) {
    updateContent(content: $content) {
      data {
        _id
        name
        content
        language
        inputTypeId
        archived
        archivedCode
      }
    }
  }
`;

interface FindContentResponse {
  data: {
    findContent: {
      data: [
        {
          _id: string;
          name: string;
          content: string;
          language: string;
          relatedContents: [
            {
              _id: string;
              name: string;
              content: string;
              language: string;
            }
          ];
        }
      ];
      status: string;
      message: string;
      errorCode: string;
      errorData: string[];
    };
  };
}

interface UpdateContentResponse {
  data: {
    updateContent: {
      data: IContent;
      status: string;
      message: string;
      errorCode: string;
      errorData: string[];
    };
  };
}

const dbName = "content_test";

let mutate: TestQuery;
let query: TestQuery;
let inputTypeId: string;
let contentId: string;

describe("Content Uploading unit test", () => {
  beforeAll(async () => {
    await connectMongoose(dbName);
  });

  beforeEach(async () => {
    const testClient = await CreateTestClient();
    mutate = testClient.mutate;
    query = testClient.query;

    const inputType: CreateInputTypeResponse = await mutate(CREATE_INPUT_TYPE, {
      variables: {
        inputType: {
          name: "input-type",
        },
      },
    });
    inputTypeId = inputType.data.createInputType.data._id;

    const content: CreateContentResponse = await mutate(CREATE_CONTENT, {
      variables: {
        content: {
          inputTypeId,
          name: "content",
          content: "content",
          summary: "summary",
          language: "en",
        },
      },
    });
    contentId = content.data.createContent.data._id;
  });

  afterEach(async () => {
    await removeAllCollections();
  });

  afterAll(async done => {
    await dropAllCollections();
    await disconnectMongoose();
    done();
  });

  describe("Create content with missing fields", () => {
    it("create content", async () => {
      const content1 = {
        name: "name",
        content: "content",
        language: "en",
        summary: "summary",
      };
      const res1: CreateContentResponse = await mutate(CREATE_CONTENT, {
        variables: {
          content: content1,
        },
      });
      expect(res1.data.createContent.errorData).toEqual(["empty-inputTypeId"]);

      const content2 = {
        inputTypeId,
        content: "content",
        language: "en",
        summary: "summary",
      };
      const res2: CreateContentResponse = await mutate(CREATE_CONTENT, {
        variables: {
          content: content2,
        },
      });
      expect(res2.data.createContent.errorData).toEqual(["empty-name"]);

      const content3 = {
        inputTypeId,
        name: "name",
        language: "en",
        summary: "summary",
      };
      const res3: CreateContentResponse = await mutate(CREATE_CONTENT, {
        variables: {
          content: content3,
        },
      });
      expect(res3.data.createContent.errorData).toEqual(["empty-content"]);
    });

    it("create content with invalid relatedContents id", async () => {
      const content2 = {
        inputTypeId,
        name: "name",
        content: "content",
        language: "en",
        summary: "summary",
        relatedContents: [contentId, "123456789"],
      };
      const res2: CreateContentResponse = await mutate(CREATE_CONTENT, {
        variables: {
          content: content2,
        },
      });

      const { status, message, errorCode, errorData } = res2.data.createContent;
      expect(status).toEqual("failure");
      expect(message).toEqual("create content fail");
      expect(errorCode).toEqual("invalid-relatedContents-id");
      expect(errorData).toEqual(["123456789"]);
    });
  });

  describe("Test language fields in content uploading", () => {
    it("test creating content with language field", async () => {
      const content1 = {
        inputTypeId,
        name: "name",
        content: "content",
        summary: "summary",
      };
      const res1: CreateContentResponse = await mutate(CREATE_CONTENT, {
        variables: {
          content: content1,
        },
      });
      expect(res1.data.createContent.data.language).toEqual("en");

      const content2 = {
        inputTypeId,
        name: "name",
        content: "content",
        summary: "summary",
        language: "english",
      };
      const res2: CreateContentResponse = await mutate(CREATE_CONTENT, {
        variables: {
          content: content2,
        },
      });
      const { status, errorCode, message } = res2.data.createContent;
      expect(status).toEqual("failure");
      expect(errorCode).toEqual("contents-validation-failed");
      expect(message).toEqual("current language value is longer than the maximum allowed length(6)");
    });
  });

  describe("Test archived content", () => {
    it("query archived content", async () => {
      const inputContents = [
        {
          inputTypeId,
          name: "first content",
          content: "First Content",
          language: "en-US",
        },
        {
          inputTypeId,
          name: "second content",
          content: "Second Content",
          language: "en-US",
          archived: true,
          archivedCode: ARCHIVED_CODE.ARCHIVED_ADMIN,
        },
        {
          inputTypeId,
          name: "third content",
          content: "Third Content",
          language: "en-US",
          archived: true,
          archivedCode: ARCHIVED_CODE.ARCHIVED_SPAM,
        },
      ];
      const contentPromises = inputContents.map(content =>
        mutate(CREATE_CONTENT, { variables: { content } })
      );
      await Promise.all(contentPromises).catch(err =>
        console.error("create contents error", JSON.stringify(err, null, 2))
      );

      const contentQueryResponse: FindContentResponse = await query(FIND_CONTENT, {
        variables: { param: { language: "en-US" } },
      });
      const { data: contents } = contentQueryResponse.data.findContent;

      expect(contents).toHaveLength(1);
      expect(contents[0].name).toEqual("first content");
      expect(contents[0].content).toEqual("First Content");
      expect(contents[0].language).toEqual("en-US");
    });

    it("update content to archived", async () => {
      const inputContent = {
        inputTypeId,
        name: "content-update-test",
        content: "Content Update Test",
        language: "en-US",
      };
      const createdContent: CreateContentResponse = await mutate(CREATE_CONTENT, {
        variables: { content: inputContent },
      });

      const { _id } = createdContent.data.createContent.data;
      const updateContent = {
        _id,
        archived: true,
        archivedCode: ARCHIVED_CODE.ARCHIVED_ADMIN,
      };
      const updatedContent: UpdateContentResponse = await mutate(UPDATE_CONTENT, {
        variables: { content: updateContent },
      });
      const { name, content, language, archived, archivedCode } = updatedContent.data.updateContent.data;

      expect(name).toEqual("content-update-test");
      expect(content).toEqual("Content Update Test");
      expect(language).toEqual("en-US");
      expect(archived).toEqual(true);
      expect(archivedCode).toEqual(ARCHIVED_CODE.ARCHIVED_ADMIN);
    });

    it("query archived related content", async () => {
      const content1 = {
        inputTypeId,
        name: "content1",
        content: "Content1",
        language: "en-US",
      };
      const res1: CreateContentResponse = await mutate(CREATE_CONTENT, {
        variables: { content: content1 },
      });

      const content2 = {
        inputTypeId,
        name: "content2",
        content: "Content2",
        language: "en-US",
        archived: true,
        archivedCode: ARCHIVED_CODE.ARCHIVED_ADMIN,
      };
      const res2: CreateContentResponse = await mutate(CREATE_CONTENT, {
        variables: { content: content2 },
      });

      const { _id: firstContentId } = res1.data.createContent.data;
      const { _id: secondContentId } = res2.data.createContent.data;
      const content3 = {
        inputTypeId,
        name: "archived-related-content-test",
        content: "Archived Related Content Test",
        language: "en-US",
        relatedContents: [firstContentId, secondContentId],
      };
      const res3: CreateContentResponse = await mutate(CREATE_CONTENT, {
        variables: { content: content3 },
      });

      const { _id: queryId, name: queryName, content: queryContent } = res3.data.createContent.data;
      const res: FindContentResponse = await query(FIND_CONTENT, {
        variables: { param: { _id: queryId } },
      });

      const { relatedContents } = res.data.findContent.data[0];
      const { name, content, language } = relatedContents[0];

      expect(queryName).toEqual("archived-related-content-test");
      expect(queryContent).toEqual("Archived Related Content Test");
      expect(relatedContents).toHaveLength(1);
      expect(name).toEqual("content1");
      expect(content).toEqual("Content1");
      expect(language).toEqual("en-US");
    });
  });
});
