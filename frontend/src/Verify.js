import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

function Verify() {
  const { certId } = useParams();
  const [certData, setCertData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCert = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/verify/verify/${certId}`);
        setCertData(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchCert();
  }, [certId]);

  if (loading) return <p>Loading...</p>;

  if (!certData) return <p>Certificate not found.</p>;

  return (
    <div>
      <h1>Certificate Verification</h1>
      <p><strong>Valid:</strong> {certData.is_valid ? 'Yes' : 'No'}</p>
      <p><strong>Student:</strong> {certData.student_name}</p>
      <p><strong>Degree:</strong> {certData.degree}</p>
      <p><strong>Year:</strong> {certData.year}</p>
      <p><strong>Status:</strong> {certData.status}</p>
      <p><strong>IPFS Hash:</strong> {certData.ipfs_hash}</p>
      {certData.qr_code && <img src={`data:image/png;base64,${certData.qr_code}`} alt="QR Code" />}
    </div>
  );
}

export default Verify;