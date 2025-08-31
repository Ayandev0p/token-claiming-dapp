import { ethers } from "hardhat";

async function main() {
  const TOKEN_ADDRESS = process.env.TOKEN_ADDRESS!;
  const MERKLE_ROOT = process.env.MERKLE_ROOT!;
  const START = Number(process.env.START || 0);
  const CLIFF = Number(process.env.CLIFF || 0);
  const DURATION = Number(process.env.DURATION || 60 * 60 * 24 * 30);

  if (!TOKEN_ADDRESS || !MERKLE_ROOT) throw new Error("TOKEN_ADDRESS and MERKLE_ROOT required");

  const ClaimVesting = await ethers.getContractFactory("ClaimVesting");
  const cv = await ClaimVesting.deploy(TOKEN_ADDRESS, MERKLE_ROOT, START, CLIFF, DURATION);
  await cv.waitForDeployment();
  console.log("ClaimVesting:", await cv.getAddress());
}

main().catch((e) => { console.error(e); process.exit(1); });
