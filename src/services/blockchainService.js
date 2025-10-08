"use strict";

const { ethers } = require("ethers");
const { provider, getContract } = require("../config/blockchain");

const toChecksum = (address) => {
  if (!ethers.isAddress(address)) {
    const error = new Error("Invalid address");
    error.statusCode = 400;
    throw error;
  }
  return ethers.getAddress(address);
};

const serializeBigInt = (value) => {
  if (typeof value === "bigint") {
    return value.toString();
  }
  if (Array.isArray(value)) {
    return value.map(serializeBigInt);
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [key, serializeBigInt(val)]),
    );
  }
  return value;
};

const getBalances = async (address) => {
  const account = toChecksum(address);
  const [ethWei, dEthWei, sEthWei] = await Promise.all([
    provider.getBalance(account),
    getContract("dETH").balanceOf(account),
    getContract("sETH").balanceOf(account),
  ]);

  return {
    account,
    balances: {
      eth: ethers.formatEther(ethWei),
      dETH: ethers.formatEther(dEthWei),
      sETH: ethers.formatEther(sEthWei),
    },
  };
};

const getStakingOverview = async (address) => {
  const account = toChecksum(address);
  const dashboard = getContract("stakingDashboard");

  const [details, overview] = await Promise.all([
    dashboard.getStakerDetails(account),
    dashboard.getStakingOverview(),
  ]);

  let recentActivity = null;
  try {
    const activityFragment = dashboard.interface.fragments.find(
      (fragment) =>
        fragment.type === "function" && fragment.name === "getStakingActivity",
    );

    if (activityFragment) {
      let rawActivity;
      if (activityFragment.inputs.length === 2) {
        rawActivity = await dashboard.getStakingActivity(account, 5);
      } else if (activityFragment.inputs.length === 1) {
        rawActivity = await dashboard.getStakingActivity(5);
      } else {
        rawActivity = await dashboard.getStakingActivity();
      }
      recentActivity = serializeBigInt(rawActivity);
    }
  } catch (activityError) {
    // Surface activity failures as null instead of failing the entire request.
    recentActivity = null;
  }

  return {
    account,
    details: serializeBigInt(details),
    overview: serializeBigInt(overview),
    recentActivity,
  };
};

const listGovernanceProposals = async (limit = 10) => {
  const governance = getContract("governance");
  const total = Number(await governance.proposalCount());

  if (!Number.isFinite(total) || total <= 0) {
    return [];
  }

  const maxItems = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 10;
  const highestId = total - 1;
  const lowestId = Math.max(0, highestId - maxItems + 1);

  const range = [];
  for (let id = highestId; id >= lowestId; id -= 1) {
    range.push(id);
  }

  const proposals = await Promise.all(
    range.map(async (proposalId) => {
      const [details, state, votes] = await Promise.all([
        governance.getProposalDetails(proposalId),
        governance.getProposalState(proposalId),
        governance.getProposalVotes(proposalId),
      ]);
      return serializeBigInt({
        proposalId,
        details,
        state,
        votes,
      });
    }),
  );

  return proposals;
};

const getGovernanceProposal = async (proposalId) => {
  if (!proposalId && proposalId !== 0) {
    const error = new Error("proposalId is required");
    error.statusCode = 400;
    throw error;
  }

  const id = Number(proposalId);
  if (Number.isNaN(id) || id < 0) {
    const error = new Error("Invalid proposalId");
    error.statusCode = 400;
    throw error;
  }

  const governance = getContract("governance");
  const total = Number(await governance.proposalCount());

  if (!Number.isFinite(total) || total <= 0) {
    const error = new Error("No proposals available");
    error.statusCode = 404;
    throw error;
  }

  if (id >= total) {
    const error = new Error("proposalId out of range");
    error.statusCode = 404;
    throw error;
  }

  const [details, description, proposer, state, votes] = await Promise.all([
    governance.getProposalDetails(id),
    governance.getProposalDescription(id),
    governance.getProposalProposer(id),
    governance.getProposalState(id),
    governance.getProposalVotes(id),
  ]);

  return serializeBigInt({
    proposalId: id,
    details,
    description,
    proposer,
    state,
    votes,
  });
};

module.exports = {
  getBalances,
  getStakingOverview,
  listGovernanceProposals,
  getGovernanceProposal,
};
