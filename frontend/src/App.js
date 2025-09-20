import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import Verify from './Verify';
import './App.css';

function AdminDashboard() {
  const [dashboard, setDashboard] = useState({});
  const [certificates, setCertificates] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetchDashboard();
    fetchCertificates();
    fetchTransactions();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get('http://localhost:8000/certificates/dashboard', {
        auth: { username: 'admin', password: 'password' } // Mock auth
      });
      setDashboard(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchCertificates = async () => {
    try {
      const response = await axios.get('http://localhost:8000/certificates/', {
        auth: { username: 'admin', password: 'password' }
      });
      setCertificates(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await axios.get('http://localhost:8000/transactions/', {
        auth: { username: 'admin', password: 'password' }
      });
      setTransactions(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="App">
      <h1>Admin Dashboard</h1>
      <div>
        <h2>Statistics</h2>
        <p>Issued: {dashboard.issued}</p>
        <p>Revoked: {dashboard.revoked}</p>
        <p>Pending: {dashboard.pending}</p>
      </div>
      <div>
        <h2>Certificates</h2>
        <ul>
          {certificates.map(cert => (
            <li key={cert.id}>
              {cert.student_name} - {cert.status}
              <br />
              <a href={`/verify/${cert.id}`}>Verify</a>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2>Transactions</h2>
        <ul>
          {transactions.map(tx => (
            <li key={tx.id}>{tx.type} - {tx.tx_hash}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AdminDashboard />} />
        <Route path="/verify/:certId" element={<Verify />} />
      </Routes>
    </Router>
  );
}

export default App;