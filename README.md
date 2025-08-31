# Token Claiming & Vesting DApp

Decentralized token claiming with Merkle whitelist and linear vesting. Works on EVM networks (Ethereum/BNB/Polygon).

## Features
- Merkle-based eligibility
- Linear vesting with cliff
- Pause/unpause
- Claim history per user
- Public `vested()` and `isEligible()` helpers

## Stack
- Solidity 0.8.24, OpenZeppelin
- Hardhat + TypeScript
- Angular frontend (ethers v6)

## Setup
```bash
npm i
```

### Env
Create `.env` in root:
```
PRIVATE_KEY=0x...
RPC_URL=https://...
TOKEN_ADDRESS=0xYourERC20
MERKLE_ROOT=0xRootFromScripts
START=1725000000
CLIFF=0
DURATION=2592000
```

### Compile & Test
```bash
npx hardhat compile
npx hardhat test
```

### Deploy
```bash
npx hardhat run scripts/deploy.ts --network sepolia
```

Fund the contract with enough tokens after deploy.

## Frontend
See `frontend/`. Update `src/environments/environment.ts` with deployed addresses and run:
```bash
cd frontend
npm i
npm start
```
