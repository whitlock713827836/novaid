// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
contract NovaID {
  struct Profile { address owner; string username; string bio; string avatar; uint256 createdAt; }
  mapping(address => Profile) public profiles;
  mapping(string => address) public nameToAddr;
  uint256 public totalProfiles;
  event Registered(address indexed user, string username);
  event Updated(address indexed user);
  function register(string calldata username, string calldata bio, string calldata avatar) external {
    require(profiles[msg.sender].createdAt == 0, "exists");
    require(nameToAddr[username] == address(0), "taken");
    require(bytes(username).length > 0 && bytes(username).length <= 32, "bad length");
    profiles[msg.sender] = Profile(msg.sender, username, bio, avatar, block.timestamp);
    nameToAddr[username] = msg.sender; totalProfiles++; emit Registered(msg.sender, username);
  }
  function update(string calldata bio, string calldata avatar) external {
    require(profiles[msg.sender].createdAt > 0, "not registered");
    profiles[msg.sender].bio = bio; profiles[msg.sender].avatar = avatar; emit Updated(msg.sender);
  }
  function getProfile(address user) external view returns (Profile memory) { return profiles[user]; }
  function resolve(string calldata username) external view returns (address) { return nameToAddr[username]; }
}