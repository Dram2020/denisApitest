"use strict";

const express = require("express");
const controller = require("../controllers/blockchainController");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Blockchain
 *   description: Read-only endpoints that expose Holesky contract data.
 */

/**
 * @swagger
 * /api/blockchain/address/{address}/balances:
 *   get:
 *     summary: Get ETH, dETH, and sETH balances for an address.
 *     tags: [Blockchain]
 *     parameters:
 *       - in: path
 *         name: address
 *         schema:
 *           type: string
 *         required: true
 *         description: Ethereum address to query.
 *     responses:
 *       200:
 *         description: Balances were retrieved successfully.
 *       400:
 *         description: Invalid address.
 */
router.get("/address/:address/balances", controller.fetchBalances);

/**
 * @swagger
 * /api/blockchain/address/{address}/staking:
 *   get:
 *     summary: Retrieve staking overview for an address.
 *     tags: [Blockchain]
 *     parameters:
 *       - in: path
 *         name: address
 *         schema:
 *           type: string
 *         required: true
 *         description: Ethereum address to query.
 *     responses:
 *       200:
 *         description: Staking information.
 *       400:
 *         description: Invalid address.
 */
router.get("/address/:address/staking", controller.fetchStakingOverview);

/**
 * @swagger
 * /api/blockchain/governance/proposals:
 *   get:
 *     summary: List the most recent governance proposals.
 *     tags: [Blockchain]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         required: false
 *         description: Maximum number of proposals to return (defaults to 10).
 *     responses:
 *       200:
 *         description: Collection of proposals.
 */
router.get("/governance/proposals", controller.fetchGovernanceList);

/**
 * @swagger
 * /api/blockchain/governance/proposals/{proposalId}:
 *   get:
 *     summary: Get details for a specific governance proposal.
 *     tags: [Blockchain]
 *     parameters:
 *       - in: path
 *         name: proposalId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Proposal identifier.
 *     responses:
 *       200:
 *         description: Proposal details.
 *       400:
 *         description: Invalid identifier.
 *       404:
 *         description: Proposal out of range.
 */
router.get(
  "/governance/proposals/:proposalId",
  controller.fetchGovernanceProposal,
);

module.exports = router;
