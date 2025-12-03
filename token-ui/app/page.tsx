"use client";

import { useState } from 'react';
import { ethers } from 'ethers';
import TokenABI from '../abis/Token.json';

const CONTRACT_ADDRESS = '0x9Ce88b6444f66453FC8c1570F4a5B6845C8d6E30';


export default function Home() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [balance, setBalance] = useState('0');
  const [isOwner, setIsOwner] = useState(false);
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [mintTo, setMintTo] = useState('');
  const [mintAmount, setMintAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('MetaMask не установлен!');
      return;
    }
    
    setLoading(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      
      console.log('Подключён адрес:', addr);
      
      setAccount(addr);
      
      // Создаём контракт
      const cont = new ethers.Contract(CONTRACT_ADDRESS, TokenABI.abi, signer);
      setContract(cont);
      
      // Ждём немного для инициализации
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Проверяем баланс с обработкой ошибок
      try {
        console.log('Запрашиваем balanceOf...');
        const bal = await cont.balanceOf(addr);
        console.log('Баланс получен:', bal.toString());
        setBalance(ethers.formatEther(bal));
      } catch (balError) {
        console.error('Ошибка balanceOf:', balError);
        setBalance('0');
      }
      
      // Проверяем owner
      try {
        console.log('Запрашиваем owner...');
        const owner = await cont.owner();
        console.log('Owner:', owner);
        setIsOwner(owner.toLowerCase() === addr.toLowerCase());
      } catch (ownerError) {
        console.error('Ошибка owner:', ownerError);
        setIsOwner(false);
      }
      
    } catch (error) {
      console.error('Ошибка подключения:', error);
      alert('Ошибка подключения MetaMask: ' + error.message);
    }
    setLoading(false);
  };

  const transferTokens = async () => {
    if (!contract || !amount || !toAddress) {
      alert('Заполни все поля!');
      return;
    }
    
    try {
      const amountWei = ethers.parseEther(amount);
      const tx = await contract.transfer(toAddress, amountWei);
      console.log('TX отправлена:', tx.hash);
      await tx.wait();
      alert('✅ Токены отправлены! TX: ' + tx.hash);
      
      const newBal = await contract.balanceOf(account);
      setBalance(ethers.formatEther(newBal));
      setAmount('');
      setToAddress('');
    } catch (error) {
      console.error('Ошибка перевода:', error);
      alert('❌ Ошибка: ' + error.message);
    }
  };

  const mintTokens = async () => {
    if (!contract || !mintAmount || !mintTo) {
      alert('Заполни все поля!');
      return;
    }
    
    try {
      const amountWei = ethers.parseEther(mintAmount);
      const tx = await contract.mint(mintTo, amountWei);
      console.log('Mint TX:', tx.hash);
      await tx.wait();
      alert('✅ Токены отчеканены! TX: ' + tx.hash);
      setMintAmount('');
      setMintTo('');
    } catch (error) {
      console.error('Ошибка минта:', error);
      alert('❌ Ошибка: ' + error.message);
    }
  };

  const watchAsset = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20',
          options: {
            address: CONTRACT_ADDRESS,
            symbol: 'HELL0',
            decimals: 18,
            image: 'https://via.placeholder.com/32?text=HELL0',
          },
        },
      });
      alert('✅ Токен добавлен в MetaMask!');
    } catch (error) {
      console.error('Ошибка watchAsset:', error);
      alert('❌ Ошибка добавления токена');
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        background: 'rgba(255,255,255,0.1)',
        backdropFilter: 'blur(20px)',
        borderRadius: '20px',
        padding: '2rem',
        boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{
          fontSize: '3rem',
          color: 'white',
          textAlign: 'center',
          marginBottom: '2rem',
          textShadow: '0 0 20px rgba(255,255,255,0.5)'
        }}>
          🪙 Token DApp (HELL0)
        </h1>

        {!account ? (
          <div style={{ textAlign: 'center' }}>
            <button
              onClick={connectWallet}
              disabled={loading}
              style={{
                background: 'linear-gradient(45deg, #4CAF50, #45a049)',
                color: 'white',
                padding: '1rem 2rem',
                border: 'none',
                borderRadius: '50px',
                fontSize: '1.2rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 10px 20px rgba(76,175,80,0.4)',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? '🔄 Подключение...' : '🔗 Подключить MetaMask'}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '1.5rem',
              borderRadius: '15px'
            }}>
              <h2 style={{ color: 'white', marginBottom: '1rem', fontSize: '1.5rem' }}>
                📱 Твой кошелёк
              </h2>
              <p style={{ color: 'white', marginBottom: '0.5rem' }}>
                Адрес: <code style={{ 
                  background: 'rgba(0,0,0,0.3)', 
                  padding: '0.3rem 0.6rem', 
                  borderRadius: '5px' 
                }}>
                  {account.slice(0,6)}...{account.slice(-4)}
                </code>
              </p>
              <p style={{ 
                fontSize: '2rem', 
                color: '#4CAF50', 
                fontWeight: 'bold',
                margin: 0 
              }}>
                💰 {balance} HELLO
              </p>
              {isOwner && (
                <p style={{ 
                  color: '#FFD700', 
                  fontSize: '1.2rem',
                  marginTop: '0.5rem'
                }}>
                  👑 Ты владелец контракта!
                </p>
              )}
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '1.5rem',
              borderRadius: '15px'
            }}>
              <h3 style={{ color: 'white', marginBottom: '1rem', fontSize: '1.5rem' }}>
                📤 Отправить токены
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <input
                  type="text"
                  placeholder="0x... адрес получателя"
                  value={toAddress}
                  onChange={(e) => setToAddress(e.target.value)}
                  style={{
                    padding: '1rem',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.1)',
                    color: 'white',
                    fontSize: '1rem'
                  }}
                />
                <input
                  type="number"
                  step="0.0001"
                  placeholder="1.5"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  style={{
                    padding: '1rem',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.1)',
                    color: 'white',
                    fontSize: '1rem'
                  }}
                />
              </div>
              <button
                onClick={transferTokens}
                disabled={!contract || !amount || !toAddress}
                style={{
                  width: '100%',
                  background: (!contract || !amount || !toAddress) 
                    ? '#ccc' 
                    : 'linear-gradient(45deg, #FF5722, #E64A19)',
                  color: 'white',
                  padding: '1rem',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '1.1rem',
                  cursor: (!contract || !amount || !toAddress) ? 'not-allowed' : 'pointer',
                  boxShadow: '0 10px 20px rgba(255,87,34,0.4)'
                }}
              >
                🚀 Отправить токены
              </button>
            </div>

            {isOwner && (
              <div style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '1.5rem',
                borderRadius: '15px'
              }}>
                <h3 style={{ color: 'white', marginBottom: '1rem', fontSize: '1.5rem' }}>
                  🪙 Чеканка токенов
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <input
                    type="text"
                    placeholder="0x... адрес для минта"
                    value={mintTo}
                    onChange={(e) => setMintTo(e.target.value)}
                    style={{
                      padding: '1rem',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.1)',
                      color: 'white',
                      fontSize: '1rem'
                    }}
                  />
                  <input
                    type="number"
                    step="0.0001"
                    placeholder="100"
                    value={mintAmount}
                    onChange={(e) => setMintAmount(e.target.value)}
                    style={{
                      padding: '1rem',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.1)',
                      color: 'white',
                      fontSize: '1rem'
                    }}
                  />
                </div>
                <button
                  onClick={mintTokens}
                  disabled={!contract || !mintAmount || !mintTo}
                  style={{
                    width: '100%',
                    background: (!contract || !mintAmount || !mintTo) 
                      ? '#ccc' 
                      : 'linear-gradient(45deg, #4CAF50, #45a049)',
                    color: 'white',
                    padding: '1rem',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '1.1rem',
                    cursor: (!contract || !mintAmount || !mintTo) ? 'not-allowed' : 'pointer',
                    boxShadow: '0 10px 20px rgba(76,175,80,0.4)'
                  }}
                >
                  🪙 Отчеканить токены
                </button>
              </div>
            )}

            <div style={{ textAlign: 'center' }}>
              <button
                onClick={watchAsset}
                style={{
                  background: 'linear-gradient(45deg, #9C27B0, #7B1FA2)',
                  color: 'white',
                  padding: '1rem 2rem',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  boxShadow: '0 10px 20px rgba(156,39,176,0.4)'
                }}
              >
                💎 Добавить HELLO в MetaMask
              </button>
            </div>

            <div style={{
              textAlign: 'center',
              padding: '1.5rem',
              background: 'rgba(0,0,0,0.3)',
              borderRadius: '15px'
            }}>
              <p style={{ color: 'white', marginBottom: '0.5rem' }}>📜 Контракт:</p>
              <a
                href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-block',
                  background: 'rgba(0,0,0,0.5)',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontFamily: 'monospace',
                  fontSize: '0.9rem'
                }}
              >
                {CONTRACT_ADDRESS}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
