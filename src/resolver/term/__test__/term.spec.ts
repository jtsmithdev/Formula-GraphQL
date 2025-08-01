import { createTestClient } from "apollo-server-integration-testing";
import {
  connectMongoose,
  dropAllCollections,
  removeAllCollections,
  disconnectMongoose,
  constructTestServer,
} from "../../../__test__/utils";

import { ITermResponse } from "../../../models";

const dbName = "term_test";

const SET_TERMS_ACCEPTED = `
  mutation SetTermsAccepted($term: TermInput) {
    setTermsAccepted(term: $term) {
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

interface AcceptTermResponse {
  data: {
    setTermsAccepted: ITermResponse;
  };
}

describe("Accept Terms", () => {
  beforeAll(async () => {
    await connectMongoose(dbName);
  });

  afterEach(async () => {
    await removeAllCollections();
  });

  afterAll(async done => {
    await dropAllCollections();
    await disconnectMongoose();
    done();
  });

  it("it sets cookie", async () => {
    const server = await constructTestServer(false, false);

    const { mutate } = createTestClient({
      apolloServer: server,
      extendMockRequest: {
        headers: {
          cookie: "csrf=blablabla",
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

    const res: AcceptTermResponse = await mutate(SET_TERMS_ACCEPTED, {
      variables: { term: { accept: true } },
    });
    const { data } = res.data.setTermsAccepted;
    expect(data.accept).toEqual(true);
  });
});
