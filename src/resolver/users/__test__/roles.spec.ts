import {
  connectMongoose,
  dropAllCollections,
  removeAllCollections,
  disconnectMongoose,
  CreateTestClient,
} from "../../../__test__/utils";
import { IRole } from "../../../models";

const dbName = "role_test";

const GET_ROLES = `
  query Roles {
    roles {
      _id
      name
    }
  }
`;

const CREATE_ROLE = `
  mutation CreateRole {
    createRole(role: {
      name: "admin"
    }) {
      _id
    }
  }
`;

interface RolesResponse {
  data: {
    roles: IRole[];
  };
}

describe("Roles", () => {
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

  it("create role", async () => {
    const { mutate, query } = await CreateTestClient();
    const res1: RolesResponse = await query(GET_ROLES);
    expect(res1.data.roles).toHaveLength(1);
    const res2: RolesResponse = await query(GET_ROLES);
    expect(res2.data.roles.map(item => item.name).includes("creator")).toEqual(true);
    await mutate(CREATE_ROLE);
    const res3: RolesResponse = await query(GET_ROLES);
    expect(res3.data.roles.map(item => item.name).includes("admin")).toEqual(true);
  });
});
