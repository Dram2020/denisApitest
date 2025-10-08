const request = require("supertest");

jest.mock("../src/services/blockchainService", () => ({
  getBalances: jest.fn(),
  getStakingOverview: jest.fn(),
  listGovernanceProposals: jest.fn(),
  getGovernanceProposal: jest.fn(),
}));

const {
  getBalances,
  getStakingOverview,
  listGovernanceProposals,
  getGovernanceProposal,
} = require("../src/services/blockchainService");

const app = require("../src/server");

describe("Blockchain routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("returns balances for a valid address", async () => {
    getBalances.mockResolvedValue({
      account: "0x123",
      balances: { eth: "1.0", dETH: "0.5", sETH: "0.2" },
    });

    const res = await request(app).get(
      "/api/blockchain/address/0x123/balances",
    );

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("balances");
    expect(getBalances).toHaveBeenCalledWith("0x123");
  });

  test("propagates validation errors from the service layer", async () => {
    const error = new Error("Invalid address");
    error.statusCode = 400;
    getBalances.mockRejectedValue(error);

    const res = await request(app).get(
      "/api/blockchain/address/notAnAddr/balances",
    );

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid address");
  });

  test("lists governance proposals", async () => {
    listGovernanceProposals.mockResolvedValue([{ proposalId: 1 }]);

    const res = await request(app).get(
      "/api/blockchain/governance/proposals",
    );

    expect(res.status).toBe(200);
    expect(res.body.proposals).toHaveLength(1);
    expect(listGovernanceProposals).toHaveBeenCalled();
  });

  test("returns governance proposal details", async () => {
    getGovernanceProposal.mockResolvedValue({ proposalId: 3 });

    const res = await request(app).get(
      "/api/blockchain/governance/proposals/3",
    );

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("proposalId", 3);
    expect(getGovernanceProposal).toHaveBeenCalledWith("3");
  });

  test("returns staking overview", async () => {
    getStakingOverview.mockResolvedValue({
      account: "0x01",
      overview: { totalStaked: "1" },
      details: {},
      recentActivity: [],
    });

    const res = await request(app).get(
      "/api/blockchain/address/0x01/staking",
    );

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("overview");
  });
});
