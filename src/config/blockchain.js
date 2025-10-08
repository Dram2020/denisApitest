"use strict";

const path = require("path");
const { ethers } = require("ethers");

const DEFAULT_RPC_URLS = ["https://rpc-holesky.rockx.com"];

const sanitizeList = (raw) =>
  raw
    .map((value) => value.trim())
    .filter(Boolean);

const parseRpcEndpoints = () => {
  const legacy = process.env.HOLESKY_RPC_URL
    ? [process.env.HOLESKY_RPC_URL]
    : [];
  const multi = process.env.HOLESKY_RPCS
    ? process.env.HOLESKY_RPCS.split(",")
    : [];

  const combined = [...legacy, ...multi, ...DEFAULT_RPC_URLS];
  return [...new Set(sanitizeList(combined))];
};

const rpcUrls = parseRpcEndpoints();
const rpcTimeout =
  Number(process.env.HOLESKY_RPC_TIMEOUT_MS) > 0
    ? Number(process.env.HOLESKY_RPC_TIMEOUT_MS)
    : 8000;

const config = {
  rpcUrls,
  rpcTimeout,
  chainId: Number(process.env.HOLESKY_CHAIN_ID || 17000),
  addresses: {
    dETH:
      process.env.DETH_ADDRESS ||
      "0x520d7dAB4A5bCE6ceA323470dbffCea14b78253a",
    sETH:
      process.env.SETH_ADDRESS ||
      "0x16b0cD88e546a90DbE380A63EbfcB487A9A05D8e",
    governance:
      process.env.GOVERNANCE_ADDRESS ||
      "0xD396FE92075716598FAC875D12E708622339FA3e",
    stakingDashboard:
      process.env.STAKING_DASHBOARD_ADDRESS ||
      "0xd33e9676463597AfFF5bB829796836631F4e2f1f",
  },
};

// Maintain compatibility for consumers that still read config.rpcUrl
config.rpcUrl = config.rpcUrls[0];

const createJsonRpcProvider = (url) => new ethers.JsonRpcProvider(url);

const primaryRpcUrl = config.rpcUrls[0];
config.primaryRpcUrl = primaryRpcUrl;
config.fallbackRpcUrls = config.rpcUrls.slice(1);

const provider = createJsonRpcProvider(primaryRpcUrl);

const loadAbi = (name) =>
  require(path.join(__dirname, "..", "..", "abis", `${name}.json`));

const registry = {
  dETH: new ethers.Contract(
    config.addresses.dETH,
    loadAbi("dETH"),
    provider,
  ),
  sETH: new ethers.Contract(config.addresses.sETH, loadAbi("sETH"), provider),
  governance: new ethers.Contract(
    config.addresses.governance,
    loadAbi("governance"),
    provider,
  ),
  stakingDashboard: new ethers.Contract(
    config.addresses.stakingDashboard,
    loadAbi("stakingDashboard"),
    provider,
  ),
};

const getContract = (name) => {
  const contract = registry[name];
  if (!contract) {
    throw new Error(`Contrato ${name} no registrado`);
  }
  return contract;
};

module.exports = {
  provider,
  getContract,
  config,
};
