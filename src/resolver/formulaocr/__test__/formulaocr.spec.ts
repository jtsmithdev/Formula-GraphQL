import { TestQuery } from "apollo-server-integration-testing";
import nock from "nock";

import { IFormulaOcrResult } from "../../../models";

import {
  connectMongoose,
  dropAllCollections,
  removeAllCollections,
  disconnectMongoose,
  CreateTestClient,
} from "../../../__test__/utils";

const CONVERT_IMG_TO_LATEX = `
  mutation ConvertImgToLatex($img: FormulaOcrInput!) {
    convertImgToLatex(img: $img) {
      data {
        _id
        location
        latex
      }
      status
      message
      errorCode
      errorData
    }
  }
`;

interface ConvertImgToLatexResponse {
  data: {
    convertImgToLatex: {
      data: IFormulaOcrResult;
      status: string;
      message: string;
      errorCode: string;
      errorData: string;
    };
  };
}

const dbName = "formulaocr_Test";

beforeAll(async () => {
  await connectMongoose(dbName);
});

afterAll(async () => {
  await dropAllCollections();
  await disconnectMongoose();
});

describe("formulaocr", () => {
  let mutate: TestQuery;
  const location =
    "https://www.drivecms.com/uploads/mcelroytutoring.com/12187929_1080265822005922_2253332009666211636_n.png";
  const latex = "x = \\frac { - b \\pm \\sqrt { b ^ { 2 } - 4 a c } } { 2 a }";

  beforeEach(async () => {
    nock.cleanAll();
    nock.disableNetConnect();
    nock("https://api.mathpix.com")
      .post("/v3/latex")
      .reply(200, {
        // eslint-disable-next-line prettier/prettier
        "latex_normal": latex,
      });

    mutate = (await CreateTestClient()).mutate;
    nock.disableNetConnect();
  });

  afterEach(async () => {
    await removeAllCollections();
  });

  it("convert img to latex formula", async () => {
    const formulaOcr: ConvertImgToLatexResponse = await mutate(CONVERT_IMG_TO_LATEX, {
      variables: {
        img: {
          location,
        },
      },
    });

    const {
      data: { location: Location, latex: Latex },
    } = formulaOcr.data.convertImgToLatex;

    expect(Location).toEqual(location);
    expect(Latex).toEqual(latex);
  });
});

describe("test formulaocr img without formula", () => {
  let mutate: TestQuery;
  const location = "https://cloud.google.com/images/social-icon-google-cloud-1200-630.png";

  beforeEach(async () => {
    nock.cleanAll();
    nock.disableNetConnect();
    nock("https://api.mathpix.com")
      .post("/v3/latex")
      .reply(200, {
        error: "No formula found",
        // eslint-disable-next-line prettier/prettier
        "error_info": {
          id: "image_no_content",
          message: "No formula found",
        },
      });

    mutate = (await CreateTestClient()).mutate;
    nock.disableNetConnect();
  });

  afterEach(async () => {
    await removeAllCollections();
  });

  it("convert img to latex formula", async () => {
    const formulaOcr: ConvertImgToLatexResponse = await mutate(CONVERT_IMG_TO_LATEX, {
      variables: {
        img: {
          location,
        },
      },
    });

    const { message, errorCode } = formulaOcr.data.convertImgToLatex;

    expect(message).toEqual("No formula found");
    expect(errorCode).toEqual("image_no_content");

    const cacheFormulaOcr: ConvertImgToLatexResponse = await mutate(CONVERT_IMG_TO_LATEX, {
      variables: {
        img: {
          location,
        },
      },
    });

    const { message: cacheMessage, errorCode: cacheErrorCode } = cacheFormulaOcr.data.convertImgToLatex;
    expect(cacheMessage).toEqual("No formula found");
    expect(cacheErrorCode).toEqual("image_no_content");
  });
});
