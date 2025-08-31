// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ClaimVesting is Ownable, Pausable {
    IERC20 public immutable token;
    bytes32 public merkleRoot;
    uint64 public start;
    uint64 public cliff;
    uint64 public duration;
    mapping(address => uint256) public claimed;

    event Claimed(address indexed user, uint256 amount);
    event ParametersUpdated(bytes32 merkleRoot, uint64 start, uint64 cliff, uint64 duration);

    constructor(IERC20 _token, bytes32 _merkleRoot, uint64 _start, uint64 _cliff, uint64 _duration) {
        require(address(_token) != address(0), "token=0");
        require(_duration > 0, "duration=0");
        token = _token;
        merkleRoot = _merkleRoot;
        start = _start;
        cliff = _cliff;
        duration = _duration;
        emit ParametersUpdated(_merkleRoot, _start, _cliff, _duration);
    }

    function setMerkleRoot(bytes32 _root) external onlyOwner {
        merkleRoot = _root;
        emit ParametersUpdated(_root, start, cliff, duration);
    }

    function setSchedule(uint64 _start, uint64 _cliff, uint64 _duration) external onlyOwner {
        require(_duration > 0, "duration=0");
        start = _start;
        cliff = _cliff;
        duration = _duration;
        emit ParametersUpdated(merkleRoot, _start, _cliff, _duration);
    }

    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }

    function isEligible(address account, uint256 allocation, bytes32[] calldata proof) public view returns (bool) {
        bytes32 leaf = keccak256(bytes.concat(keccak256(abi.encode(account, allocation))));
        return MerkleProof.verifyCalldata(proof, merkleRoot, leaf);
    }

    function vested(uint256 allocation, uint64 nowTs) public view returns (uint256) {
        if (nowTs < start + cliff) return 0;
        if (nowTs >= start + duration) return allocation;
        uint256 elapsed = nowTs - start;
        return (allocation * elapsed) / duration;
    }

    function claim(uint256 allocation, bytes32[] calldata proof) external whenNotPaused {
        require(isEligible(msg.sender, allocation, proof), "ineligible");
        uint256 v = vested(allocation, uint64(block.timestamp));
        uint256 releasable = v - claimed[msg.sender];
        require(releasable > 0, "nothing to claim");
        claimed[msg.sender] += releasable;
        require(token.transfer(msg.sender, releasable), "transfer failed");
        emit Claimed(msg.sender, releasable);
    }
}
