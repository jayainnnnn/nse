import React, { useState } from 'react';
import { uploadFile } from '../services/api';

function Upload() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileType, setFileType] = useState('daily_data');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (ext === 'csv' || ext === 'xlsx' || ext === 'xls') {
        setSelectedFile(file);
        setMessage(null);
      } else {
        setMessage({ type: 'error', text: 'Please select a CSV or Excel file' });
        setSelectedFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage({ type: 'error', text: 'Please select a file first' });
      return;
    }

    try {
      setUploading(true);
      setMessage(null);
      
      const result = await uploadFile(selectedFile, fileType);
      
      setMessage({ 
        type: 'success', 
        text: `File uploaded successfully! ${result.message || ''}` 
      });
      setSelectedFile(null);
      
      // Reset file input
      document.getElementById('file-input').value = '';
      
    } catch (err) {
      console.error('Error uploading file:', err);
      setMessage({ 
        type: 'error', 
        text: err.response?.data?.error || 'Failed to upload file' 
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Upload Data</h2>
        <p>Upload CSV or Excel files to update your trading data</p>
      </div>

      <div style={{ maxWidth: '600px' }}>
        {/* File Type Selection */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Select Data Type:
          </label>
          <select
            value={fileType}
            onChange={(e) => setFileType(e.target.value)}
            style={{ 
              width: '100%',
              padding: '0.75rem',
              borderRadius: '4px',
              border: '1px solid #ddd',
              fontSize: '1rem'
            }}
            disabled={uploading}
          >
            <option value="daily_data">Daily Data (Price Data)</option>
            <option value="strategy_data">Strategy Data (Trade Strategies)</option>
          </select>
          <small style={{ color: '#666', marginTop: '0.5rem', display: 'block' }}>
            {fileType === 'daily_data' 
              ? 'Upload CSV file with columns: date, trading_symbol, ltp, volume, etc.'
              : 'Upload Excel file with columns: trading_symbol, entry_price, target_price, stop_loss, quantity, should_trade, etc.'
            }
          </small>
        </div>

        {/* File Input */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Select File:
          </label>
          <input
            id="file-input"
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            disabled={uploading}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '4px',
              border: '1px solid #ddd',
              fontSize: '1rem'
            }}
          />
          {selectedFile && (
            <div style={{ marginTop: '0.5rem', color: '#666' }}>
              Selected: <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(2)} KB)
            </div>
          )}
        </div>

        {/* Upload Button */}
        <button
          className="btn btn-primary"
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
          style={{ 
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            width: '100%'
          }}
        >
          {uploading ? 'Uploading...' : 'Upload File'}
        </button>

        {/* Message */}
        {message && (
          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            borderRadius: '4px',
            backgroundColor: message.type === 'success' ? '#e3f5ec' : '#fee',
            color: message.type === 'success' ? '#00c781' : '#ff5348',
            border: `1px solid ${message.type === 'success' ? '#00c781' : '#ff5348'}`
          }}>
            {message.text}
          </div>
        )}

        {/* Instructions */}
        <div style={{ 
          marginTop: '2rem',
          padding: '1.5rem',
          backgroundColor: '#f9f9f9',
          borderRadius: '4px',
          border: '1px solid #e0e0e0'
        }}>
          <h4 style={{ marginBottom: '1rem' }}>Instructions:</h4>
          <ul style={{ paddingLeft: '1.5rem', lineHeight: '1.8', color: '#666' }}>
            <li>Select the type of data you want to upload</li>
            <li>Choose a CSV or Excel file from your computer</li>
            <li>The system will automatically append new records to existing data</li>
            <li>Duplicate entries (based on date + symbol) will be skipped</li>
            <li>For strategy data, new trades will be added with default "should_trade" = 1</li>
          </ul>
        </div>

        {/* File Format Examples */}
        <div style={{ marginTop: '2rem' }}>
          <h4 style={{ marginBottom: '1rem' }}>Expected File Formats:</h4>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <strong>Daily Data CSV:</strong>
            <pre style={{ 
              backgroundColor: '#f5f5f5',
              padding: '1rem',
              borderRadius: '4px',
              overflow: 'auto',
              fontSize: '0.85rem',
              marginTop: '0.5rem'
            }}>
{`date,trading_symbol,ltp,volume,lot_size,...
2025-11-03,ABB25NOV4400PE,4.0,375,125,...
2025-11-03,ABB25NOV4600PE,7.55,98125,125,...`}
            </pre>
          </div>

          <div>
            <strong>Strategy Data Excel:</strong>
            <pre style={{ 
              backgroundColor: '#f5f5f5',
              padding: '1rem',
              borderRadius: '4px',
              overflow: 'auto',
              fontSize: '0.85rem',
              marginTop: '0.5rem'
            }}>
{`id,trading_symbol,base_symbol,entry_price,target_price,stop_loss,quantity,should_trade,entry_date,expiry_date,option_type,strike,strategy_name
1,NIFTY25NOV24000CE,NIFTY,100,150,80,50,1,2025-11-03,2025-11-27,c,24000,Bull Call Spread`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Upload;
