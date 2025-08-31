import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";
import { StandardMerkleTree } from "@openzeppelin/merkle-tree";

describe("ClaimVesting", () => {
  it("eligibility, vesting, claim", async () => {
    const [owner, a1] = await ethers.getSigners();

    // Build Merkle tree: [address, amount]
    const rows: [string, bigint][] = [[a1.address, 1000n]];
    const tree = StandardMerkleTree.of(rows, ["address","uint256"]);
    const proof = tree.getProof(0).map(p => p[0]);

    // Deploy test token & vesting
    const token = await (await ethers.getContractFactory("contracts/test/ERC20Mint.sol:ERC20Mint")).deploy("Test","TST");
    await token.waitForDeployment();

    const start = await time.latest();
    const cliff = 60n;
    const duration = 600n;

    const CV = await ethers.getContractFactory("ClaimVesting");
    const cv = await CV.deploy(await token.getAddress(), tree.root as `0x${string}`, start, Number(cliff), Number(duration));
    await cv.waitForDeployment();

    await token.mint(await cv.getAddress(), 100000);

    expect(await cv.isEligible(a1.address, 1000, proof as any)).to.eq(true);

    await time.increaseTo(start + Number(cliff) + 100);
    const v = await cv.vested(1000, start + Number(cliff) + 100);
    expect(v).to.be.greaterThan(0);

    const before = await token.balanceOf(a1.address);
    await cv.connect(a1).claim(1000, proof as any);
    const after = await token.balanceOf(a1.address);
    expect(after - before).to.eq(v);
  });
});
