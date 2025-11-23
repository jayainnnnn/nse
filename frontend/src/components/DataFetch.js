import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './DataFetch.css';

const DataFetch = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [dataFiles, setDataFiles] = useState([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isCancelled, setIsCancelled] = useState(false);
  
  const cancelTokenRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startTimer = () => {
    setElapsedTime(0);
    timerRef.current = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const handleCancelFetch = () => {
    if (cancelTokenRef.current) {
      cancelTokenRef.current.cancel('Data fetch cancelled by user');
      setIsCancelled(true);
      setLoading(false);
      stopTimer();
      setError('Data fetch cancelled');
    }
  };

  const handleFetchData = async () => {
    try {
      setError('');
      setMessage('');
      setLoading(true);
      setIsCancelled(false);
      startTimer();
      
      // Create cancel token
      cancelTokenRef.current = axios.CancelToken.source();
      
      const response = await axios.post('/api/data/fetch-complete', {
        startDate,
        endDate
      }, {
        cancelToken: cancelTokenRef.current.token
      });
      
      stopTimer();
      
      if (response.data.success) {
        setMessage(`Data fetched and merged successfully! Time taken: ${formatTime(elapsedTime)}`);
        fetchDataFiles();
      }
    } catch (error) {
      stopTimer();
      if (axios.isCancel(error)) {
        setError('Data fetch was cancelled');
      } else {
        setError(error.response?.data?.error || 'Failed to fetch data');
      }
    } finally {
      setLoading(false);
      cancelTokenRef.current = null;
    }
  };

  const fetchDataFiles = async () => {
    try {
      const response = await axios.get('/api/data/files');
      if (response.data.success) {
        setDataFiles(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching data files:', error);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="data-fetch">
      <h3>Fetch NSE/NFO Data</h3>
      
      {error && <div className="error-message">{error}</div>}
      {message && <div className="success-message">{message}</div>}
      
      {loading && (
        <div className="fetch-progress">
          <div className="progress-info">
            <span className="progress-text">Fetching data... Please wait</span>
            <span className="elapsed-time">Time elapsed: {formatTime(elapsedTime)}</span>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar-animated"></div>
          </div>
        </div>
      )}
      
      <div className="date-range-form">
        <div className="form-group">
          <label>Start Date:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>
        
        <div className="form-group">
          <label>End Date:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>
        
        <div className="button-group">
          <button 
            onClick={handleFetchData}
            disabled={loading || !startDate || !endDate}
            className="btn-fetch"
          >
            {loading ? 'Fetching...' : 'Fetch Data'}
          </button>
          
          {loading && (
            <button 
              onClick={handleCancelFetch}
              className="btn-cancel"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
      
      <div className="data-files">
        <div className="files-header">
          <h4>Available Data Files</h4>
          <button onClick={fetchDataFiles} className="btn-refresh">
            Refresh
          </button>
        </div>
        
        {dataFiles.length > 0 ? (
          <table className="files-table">
            <thead>
              <tr>
                <th>File Name</th>
                <th>Size</th>
                <th>Last Modified</th>
              </tr>
            </thead>
            <tbody>
              {dataFiles.map((file, index) => (
                <tr key={index}>
                  <td>{file.name}</td>
                  <td>{formatFileSize(file.size)}</td>
                  <td>{new Date(file.modified).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="no-files">No data files found. Fetch data to get started.</p>
        )}
      </div>
    </div>
  );
};

export default DataFetch;
