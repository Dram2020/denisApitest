"use strict";

const {
  getBalances,
  getStakingOverview,
  listGovernanceProposals,
  getGovernanceProposal,
} = require("../services/blockchainService");

const wrap = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

exports.fetchBalances = wrap(async (req, res) => {
  const { address } = req.params;
  const payload = await getBalances(address);
  res.json(payload);
});

exports.fetchStakingOverview = wrap(async (req, res) => {
  const { address } = req.params;
  const payload = await getStakingOverview(address);
  res.json(payload);
});

exports.fetchGovernanceList = wrap(async (req, res) => {
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const proposals = await listGovernanceProposals(limit);
  res.json({ proposals });
});

exports.fetchGovernanceProposal = wrap(async (req, res) => {
  const { proposalId } = req.params;
  const proposal = await getGovernanceProposal(proposalId);
  res.json(proposal);
});
