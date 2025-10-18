require("@nomiclabs/hardhat-ethers");

const privateKey = "0x655287b62f52ac6802b8ef1fa1ee86e2fce4bb5b4baa894203a725f557ec83ee";

module.exports = {
  solidity: "0.8.0",
  networks: {
    localhost: {
      url: "http://127.0.0.1:7545",
      accounts: [privateKey],
    }
  }
};
