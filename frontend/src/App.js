import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import contractABI from "./ContractABI.json";

// Use your new contract address here (from Ganache deployment)
const CONTRACT_ADDRESS = "0x005C2b6FdEd595b16183a8C428d9a24a348EcE98";

// ---- Styling ----
const outer = {
  background: "#f6f8fc",
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center"
};
const card = {
  background: "#fff",
  borderRadius: "16px",
  boxShadow: "0 6px 24px rgba(30,60,100,0.12)",
  padding: "38px 40px 34px 40px",
  width: "100%",
  maxWidth: "420px",
  marginTop: "24px"
};
const heading = {
  fontWeight: "800",
  fontSize: "2.2rem",
  marginBottom: "14px",
  textAlign: "center"
};
const connectBtn = {
  marginTop: "18px",
  marginBottom: "26px",
  background: "#1675fa",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  padding: "10px 28px",
  fontSize: "1.1rem",
  fontWeight: "700",
  cursor: "pointer",
  display: "block",
  marginLeft: "auto",
  marginRight: "auto"
};
const sectionHead = { fontWeight: 700, margin: "24px 0 6px 0", fontSize: "1.08rem" };
const input = {
  fontSize: "17px",
  padding: "11px 15px",
  borderRadius: "8px",
  border: "1px solid #e2e6ea",
  marginRight: "10px",
  marginBottom: "10px",
  width: "62%",
  outline: "none"
};
const actionBtn = {
  padding: "11px 22px",
  background: "#1675fa",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  fontWeight: "700",
  cursor: "pointer",
  fontSize: "16px",
  marginLeft: "8px"
};
const ownerText = { color: "#05a75f", fontWeight: "700", fontSize: "1.07rem", marginTop: "14px" };

function App() {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [contract, setContract] = useState(null);
  const [provider, setProvider] = useState(null);

  const [vehicleIdRegister, setVehicleIdRegister] = useState("");
  const [model, setModel] = useState("");
  const [vehicleIdRequest, setVehicleIdRequest] = useState("");
  const [buyerAddress, setBuyerAddress] = useState("");
  const [vehicleIdApprove, setVehicleIdApprove] = useState("");
  const [vehicleIdVerify, setVehicleIdVerify] = useState("");
  const [owner, setOwner] = useState("");

  useEffect(() => {
    if (window.ethereum) {
      const ethProvider = new ethers.providers.Web3Provider(window.ethereum, "any");
      setProvider(ethProvider);
      window.ethereum.on("accountsChanged", async (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          const signer = ethProvider.getSigner();
          const vehicleContract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, signer);
          setContract(vehicleContract);
          const rawBalance = await ethProvider.getBalance(accounts[0]);
          const formattedBalance = ethers.utils.formatEther(rawBalance);
          setBalance(formattedBalance);
        } else {
          setAccount(null);
          setContract(null);
          setBalance(null);
        }
      });
    }
  }, []);

  async function connectWallet() {
    if (!window.ethereum) {
      alert("MetaMask not detected");
      return;
    }
    try {
      // Switch to Ganache network first
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x539' }], // 0x539 = 1337; change if Chain ID is different!
      });

      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      setAccount(accounts[0]);
      const ethProvider = new ethers.providers.Web3Provider(window.ethereum, "any");
      setProvider(ethProvider);
      const signer = ethProvider.getSigner();
      const vehicleContract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, signer);
      setContract(vehicleContract);

      const rawBalance = await ethProvider.getBalance(accounts[0]);
      const formattedBalance = ethers.utils.formatEther(rawBalance);
      setBalance(formattedBalance);
    } catch (error) {
      // If chain not added in MetaMask, try to add it
      if (error.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: '0x539', // 0x539 = 1337
              chainName: 'Ganache',
              rpcUrls: ['http://127.0.0.1:7545'],
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: 18
              }
            }]
          });
        } catch (addError) {
          alert("Add Ganache network in MetaMask failed");
        }
      } else {
        console.error("Wallet connection failed", error);
      }
    }
  }

  async function registerVehicle() {
    if (!contract) {
      alert("Please connect wallet first");
      return;
    }
    try {
      await (await contract.registerVehicle(vehicleIdRegister, model)).wait();
      alert("Vehicle Registered!");
      setVehicleIdRegister("");
      setModel("");
    } catch (err) {
      console.error(err);
      alert("Error registering vehicle.");
    }
  }

  async function requestTransfer() {
    if (!contract) {
      alert("Please connect wallet first");
      return;
    }
    try {
      await (await contract.requestTransfer(vehicleIdRequest, buyerAddress)).wait();
      alert("Transfer Requested!");
      setVehicleIdRequest("");
      setBuyerAddress("");
    } catch (err) {
      console.error(err);
      alert("Error requesting transfer.");
    }
  }

  async function approveTransfer() {
    if (!contract) {
      alert("Please connect wallet first");
      return;
    }
    try {
      await (await contract.approveTransfer(vehicleIdApprove)).wait();
      alert("Transfer Approved!");
      setVehicleIdApprove("");
    } catch (err) {
      console.error("Approve Transfer Error:", err);
      alert("Error approving transfer: " + (err.data?.message || err.message || "Unknown error"));
    }
  }

  async function verifyOwner() {
    if (!contract) {
      alert("Please connect wallet first");
      return;
    }
    try {
      const currentOwner = await contract.getOwner(vehicleIdVerify);
      setOwner(currentOwner);
    } catch (err) {
      console.error(err);
      alert("Error fetching owner.");
    }
  }

  return (
    <div style={outer}>
      <div>
        <h1 style={heading}>Vehicle Registry DApp</h1>
        {!account && (
          <button style={connectBtn} onClick={connectWallet}>Connect MetaMask Wallet</button>
        )}
      </div>

      <div style={card}>
        {account && (
          <div style={{ marginBottom: 17, textAlign: "center", fontSize: "0.97rem" }}>
            Connected Account:{" "}
            <span style={{ color: "#1675fa", fontWeight: "700", wordBreak: "break-all" }}>{account}</span>
            <br />
            Balance: <span style={{ color: "#05a75f", fontWeight: "700" }}>{balance ? `${balance} ETH` : "Loading..."}</span>
          </div>
        )}
        <div>
          <div style={sectionHead}>Register Vehicle</div>
          <input style={input} placeholder="Vehicle ID" value={vehicleIdRegister} onChange={e => setVehicleIdRegister(e.target.value)} />
          <input style={input} placeholder="Model" value={model} onChange={e => setModel(e.target.value)} />
          <button style={actionBtn} onClick={registerVehicle}>Register</button>
        </div>
        <hr style={{ margin: "23px 0", borderColor: "#eee" }} />
        <div>
          <div style={sectionHead}>Request Transfer</div>
          <input style={input} placeholder="Vehicle ID" value={vehicleIdRequest} onChange={e => setVehicleIdRequest(e.target.value)} />
          <input style={input} placeholder="Buyer Address" value={buyerAddress} onChange={e => setBuyerAddress(e.target.value)} />
          <button style={actionBtn} onClick={requestTransfer}>Request Transfer</button>
        </div>
        <hr style={{ margin: "23px 0", borderColor: "#eee" }} />
        <div>
          <div style={sectionHead}>Approve Transfer</div>
          <input style={input} placeholder="Vehicle ID" value={vehicleIdApprove} onChange={e => setVehicleIdApprove(e.target.value)} />
          <button style={actionBtn} onClick={approveTransfer}>Approve Transfer</button>
        </div>
        <hr style={{ margin: "23px 0", borderColor: "#eee" }} />
        <div>
          <div style={sectionHead}>Verify Ownership</div>
          <input style={input} placeholder="Vehicle ID" value={vehicleIdVerify} onChange={e => setVehicleIdVerify(e.target.value)} />
          <button style={actionBtn} onClick={verifyOwner}>Verify Owner</button>
          {owner && (
            <div style={ownerText}>Current Owner: {owner}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
