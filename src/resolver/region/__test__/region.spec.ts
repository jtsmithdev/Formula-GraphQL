import { TestQuery } from "apollo-server-integration-testing";

import {
  connectMongoose,
  dropAllCollections,
  removeAllCollections,
  disconnectMongoose,
  CreateTestClient,
} from "../../../__test__/utils";

import { IRegion } from "../../../models";

const CREATE_REGION = `
  mutation CreateRegion($region: RegionInput!) {
    createRegion(region: $region) {
      data {
        _id
        name
        city
        county
        state
        country
        archived
      }
      status
      message
      errorCode
      errorData
    }
  }
`;

const FIND_REGION = `
  query FindRegion($param: RegionQueryInput!) {
    findRegion(param: $param) {
      data {
        _id
        name
        city
        county
        state
        country
        archived
      }
      status
      message
      errorCode
      errorData
    }
  }
`;

interface FindRegionResponse {
  data: {
    findRegion: {
      data: IRegion[];
      status: string;
      message: string;
      errorCode: string;
      errorData: string;
    };
  };
}

const dbName = "region_test";

let mutate: TestQuery;
let query: TestQuery;

describe("Query Region unit test", () => {
  beforeAll(async () => {
    await connectMongoose(dbName);
  });

  beforeEach(async () => {
    const testClient = await CreateTestClient();
    mutate = testClient.mutate;
    query = testClient.query;
  });

  afterEach(async () => {
    await removeAllCollections();
  });

  afterAll(async done => {
    await dropAllCollections();
    await disconnectMongoose();
    done();
  });

  it("query archived region", async () => {
    const region1 = {
      name: "first region",
      city: "first region city",
      country: "US",
      archived: true,
    };
    await mutate(CREATE_REGION, {
      variables: { region: region1 },
    });

    const region2 = {
      name: "second region",
      city: "second region city",
      country: "US",
      archived: false,
    };
    await mutate(CREATE_REGION, {
      variables: { region: region2 },
    });

    const region3 = {
      name: "third region",
      city: "third region city",
      country: "US",
      archived: true,
    };
    await mutate(CREATE_REGION, {
      variables: { region: region3 },
    });

    const res: FindRegionResponse = await query(FIND_REGION, {
      variables: { param: { country: "US" } },
    });
    const regions = res.data.findRegion.data;

    expect(regions).toHaveLength(1);
    expect(regions[0].name).toEqual("second region");
    expect(regions[0].city).toEqual("second region city");
    expect(regions[0].country).toEqual("US");
  });
});
