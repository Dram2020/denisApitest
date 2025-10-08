const request = require("supertest");

const provider = {
  getNetwork: jest.fn(),
  getBlockNumber: jest.fn(),
};

const config = {
  rpcUrls: ["https://rpc.primary"],
};

jest.mock("../src/config/blockchain", () => ({
  provider,
  config,
  getContract: jest.fn(),
}));

const app = require("../src/server");

describe("Health endpoints", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    provider.getNetwork.mockResolvedValue({ chainId: 17000n, name: "holesky" });
    provider.getBlockNumber.mockResolvedValue(123456);
  });

  test("GET /api/health/rpc returns provider status", async () => {
    const res = await request(app).get("/api/health/rpc");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      status: "ok",
      chainId: 17000,
      name: "holesky",
      blockNumber: 123456,
      endpoints: config.rpcUrls,
    });
    expect(typeof res.body.checkedAt).toBe("string");
    expect(provider.getNetwork).toHaveBeenCalledTimes(1);
    expect(provider.getBlockNumber).toHaveBeenCalledTimes(1);
  });

  test("GET /api/health/rpc returns 503 when provider fails", async () => {
    provider.getNetwork.mockRejectedValueOnce(new Error("rpc down"));

    const res = await request(app).get("/api/health/rpc");

    expect(res.status).toBe(503);
    expect(res.body).toHaveProperty("error", "rpc down");
  });
});
