import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "@nomicfoundation/hardhat-verify";
import * as dotenv from "dotenv";
dotenv.config();

const config: HardhatUserConfig = {
  solidity: { version: "0.8.24", settings: { optimizer: { enabled: true, runs: 200 } } },
  networks: {
    hardhat: {},
    sepolia: { url: process.env.RPC_URL || "", accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [] },
    bscTestnet: { url: process.env.RPC_URL_BSC || "", accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [] }
  },
  etherscan: { apiKey: { sepolia: process.env.ETHERSCAN_KEY || "", bscTestnet: process.env.BSCSCAN_KEY || "" } }
};
export default config;
