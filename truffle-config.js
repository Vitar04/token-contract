const HDWalletProvider = require("@truffle/hdwallet-provider");
require('dotenv').config();

const mnemonic = process.env.MNEMONIC || "";
const sepoliaRpcUrl = "https://ethereum-sepolia-rpc.publicnode.com";

module.exports = {
  contracts_build_directory: './build/contracts',
  networks: {
    development: {
      host: "127.0.0.1",
      port: 8545,
      network_id: "*",
    },
    sepolia: {
      provider: () => new HDWalletProvider(mnemonic, sepoliaRpcUrl),
      network_id: 11155111,
      gas: 5500000,
      confirmations: 2,
      timeoutBlocks: 200,
      skipDryRun: true,
      chainId: 11155111,
    },
  },
  compilers: {
    solc: {
      version: "0.8.17",
    },
  },
  plugins: ['truffle-plugin-verify'],
  api_keys: {
    etherscan: process.env.ETHERSCAN_API_KEY || '',
  },
};
