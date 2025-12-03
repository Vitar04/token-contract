const Token = artifacts.require("Token");

module.exports = async function (deployer) {
  const totalSupply = 10000n * BigInt(1e18); // 10000 токенов
  
  // Деплойим контракт
  await deployer.deploy(Token, "HelloToken", "HELL0", totalSupply);
  
  // Получаем экземпляр развернутого контракта
  const instance = await Token.deployed();
  
  console.log("Token deployed at:", instance.address);
  
  const newOwner = "0x637D9e2F76dF5A3ee6c6fA2192173821E03915a2";
  
  await instance.transferOwnership(newOwner);
  console.log("Ownership transferred to:", newOwner);
};
