# denisApitest

Read-only backend that surfaces on-chain information from the `dETH`, `sETH`, `Governance`, and `StakingDashboard` contracts deployed on the Ethereum Holesky network. The service exposes a Swagger-documented REST API so it can be exercised from front-end applications or automation tooling without needing private keys.

## Highlights

- **Public queries only**: every endpoint is `GET` and performs read-only blockchain calls.
- **Contract coverage**:
  - ETH / dETH / sETH balances for any account.
  - Individual staking status plus global metrics from `StakingDashboard`.
  - Governance proposal listing and detail retrieval.
- **Interactive docs** available at `/api/docs` (Swagger UI).
- **Unit tests** powered by Jest and Supertest with mocked blockchain access.
- **Docker support** for both development (hot reload) and production images.

## Prerequisites

- Node.js 18
- npm 9
- Optional: Docker 24

## Installation

```bash
cd denisApitest
npm install
```

1. Copy `.env.example` to `.env` and adjust the configuration if you need different RPC endpoints or contract addresses:

```env
PORT=4100
HOLESKY_RPCS=https://rpc-holesky.rockx.com,https://holesky.drpc.org
#HOLESKY_RPC_TIMEOUT_MS=8000
DETH_ADDRESS=0x520d7dAB4A5bCE6ceA323470dbffCea14b78253a
SETH_ADDRESS=0x16b0cD88e546a90DbE380A63EbfcB487A9A05D8e
GOVERNANCE_ADDRESS=0xD396FE92075716598FAC875D12E708622339FA3e
STAKING_DASHBOARD_ADDRESS=0xd33e9676463597AfFF5bB829796836631F4e2f1f
LOG_LEVEL=dev
```

- `HOLESKY_RPCS` accepts a comma-separated list; place quota-free endpoints first (RockX is used by default) and add more only after confirming they return Holesky (`eth_chainId = 0x4268`). The service always uses the first entry in the list; keep the rest as a manual backup by editing `.env` when needed.
- The dRPC endpoint enforces a batch limit of 3 requests on the free tier; keep it as a fallback to avoid HTTP 500 errors.
- `HOLESKY_RPC_TIMEOUT_MS` (optional) defines the per-request timeout in milliseconds.

2. Start the server:

```bash
npm start
```

The API becomes available at `http://localhost:4100` and the documentation at `http://localhost:4100/api/docs`.

## Core Endpoints

- `GET /api/health` – checks connectivity with the Holesky network.
- `GET /api/health/rpc` – verifies the configured RPC endpoint and returns the current block.
- `GET /api/blockchain/address/{address}/balances` – returns ETH, dETH, and sETH balances for the given address.
- `GET /api/blockchain/address/{address}/staking` – delivers individual staking metrics alongside global dashboard data.
- `GET /api/blockchain/governance/proposals?limit=10` – lists the latest governance proposals.
- `GET /api/blockchain/governance/proposals/{proposalId}` – shows the details for a single proposal.

> All endpoints are read-only and fetch data directly from the configured RPC provider.

## Manual Testing
Address: 0x0D0B666Cc202c3C48AD22F9f9593cB8800d6617a
Proposal: 1
Proposal Id:1

## Testing

Run the unit test suite:

```bash
npm test
```

Coverage reports are generated inside `coverage/`.

## Docker Usage

**Development (hot reload)**

```bash
docker compose up --build
```

This mounts the local source into the container, installs dependencies including devDependencies, and runs `npm run dev` (nodemon). Changes under `src/` trigger an automatic restart. Stop the stack with `docker compose down`.

**Production image**

```bash
docker build -t denis-apitest .
docker run --rm -p 4100:4100 --env-file .env denis-apitest
```

The container reads configuration from `.env`. Ensure the file exists before building or pass variables with `-e`.

## Project Structure

```
denisApitest/
├── src/
│   ├── config/           # Ethers provider and contract registry
│   ├── controllers/      # HTTP controllers
│   ├── middleware/       # Error handling
│   ├── routes/           # Endpoint definitions + Swagger annotations
│   ├── services/         # Business logic and on-chain queries
│   └── swagger/          # Swagger configuration
├── tests/                # Jest + Supertest suites
├── Dockerfile
├── .dockerignore
├── .env.example
└── package.json
```

## Security Notes

- The backend never signs transactions or stores keys; it exposes public data only.
- If you switch to a private RPC provider, add authentication or access controls before exposing the service publicly.
- Review the ABIs under `abis/` periodically to keep them aligned with deployed contracts.