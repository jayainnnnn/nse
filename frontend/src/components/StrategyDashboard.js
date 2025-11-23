import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './StrategyDashboard.css';

const StrategyDashboard = ({ isKiteAuthenticated }) => {
  const [strategies, setStrategies] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [newStrategy, setNewStrategy] = useState({
    date: new Date().toISOString().split('T')[0],
    strategyName: '',
    symbolCombo: '',
    entryPrice: '',
    margin: '',
    term: 's'
  });

  useEffect(() => {
    fetchStrategies();
    fetchSummary();
  }, []);

  const fetchStrategies = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/strategy');
      if (response.data.success) {
        setStrategies(response.data.data);
      }
    } catch (error) {
      setError('Failed to fetch strategies');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await axios.get('/api/strategy/pnl-summary');
      if (response.data.success) {
        setSummary(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch summary:', error);
    }
  };

  const handleUpdatePrices = async () => {
    if (!isKiteAuthenticated) {
      setError('Please authenticate with Kite first');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await axios.post('/api/strategy/update-prices');
      
      if (response.data.success) {
        setStrategies(response.data.data);
        fetchSummary();
        alert('Prices updated successfully!');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to update prices');
    } finally {
      setLoading(false);
    }
  };

  const handleAddStrategy = async (e) => {
    e.preventDefault();
    
    try {
      setError('');
      const response = await axios.post('/api/strategy', newStrategy);
      
      if (response.data.success) {
        setStrategies([...strategies, response.data.data]);
        setShowAddForm(false);
        setNewStrategy({
          date: new Date().toISOString().split('T')[0],
          strategyName: '',
          symbolCombo: '',
          entryPrice: '',
          margin: '',
          term: 's'
        });
        fetchSummary();
        alert('Strategy added successfully!');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to add strategy');
    }
  };

  const filteredStrategies = filterDate
    ? strategies.filter(s => s.date === filterDate)
    : strategies;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value);
  };

  return (
    <div className="strategy-dashboard">
      <div className="dashboard-header">
        <h2>Strategy Trading Dashboard</h2>
        <div className="header-actions">
          <button 
            onClick={handleUpdatePrices}
            disabled={loading || !isKiteAuthenticated}
            className="btn-update"
          >
            {loading ? 'Updating...' : 'Update Current Prices'}
          </button>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn-add"
          >
            {showAddForm ? 'Cancel' : 'Add Strategy'}
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {!isKiteAuthenticated && (
        <div className="warning-message">
          Please authenticate with Kite to fetch live prices
        </div>
      )}

      {showAddForm && (
        <div className="add-strategy-form">
          <h3>Add New Strategy</h3>
          <form onSubmit={handleAddStrategy}>
            <div className="form-row">
              <div className="form-group">
                <label>Date:</label>
                <input
                  type="date"
                  value={newStrategy.date}
                  onChange={(e) => setNewStrategy({...newStrategy, date: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Strategy Name:</label>
                <input
                  type="text"
                  value={newStrategy.strategyName}
                  onChange={(e) => setNewStrategy({...newStrategy, strategyName: e.target.value})}
                  placeholder="e.g., Bull Call Spread"
                  required
                />
              </div>
            </div>
            <div className="form-group full-width">
              <label>Symbol Combo:</label>
              <input
                type="text"
                value={newStrategy.symbolCombo}
                onChange={(e) => setNewStrategy({...newStrategy, symbolCombo: e.target.value})}
                placeholder="e.g., Buy NIFTY25DEC24000CE & Sell NIFTY25DEC24200CE"
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Entry Price:</label>
                <input
                  type="number"
                  step="0.01"
                  value={newStrategy.entryPrice}
                  onChange={(e) => setNewStrategy({...newStrategy, entryPrice: e.target.value})}
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="form-group">
                <label>Margin:</label>
                <input
                  type="number"
                  step="0.01"
                  value={newStrategy.margin}
                  onChange={(e) => setNewStrategy({...newStrategy, margin: e.target.value})}
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="form-group">
                <label>Term:</label>
                <select
                  value={newStrategy.term}
                  onChange={(e) => setNewStrategy({...newStrategy, term: e.target.value})}
                >
                  <option value="s">Short</option>
                  <option value="m">Medium</option>
                  <option value="l">Long</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn-submit">Add Strategy</button>
          </form>
        </div>
      )}

      {summary && (
        <div className="summary-cards">
          <div className="summary-card">
            <h4>Total Strategies</h4>
            <p className="card-value">{summary.totalStrategies}</p>
          </div>
          <div className="summary-card">
            <h4>Open Positions</h4>
            <p className="card-value">{summary.openStrategies}</p>
          </div>
          <div className="summary-card">
            <h4>Total P&L</h4>
            <p className={`card-value ${summary.totalPnL >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(summary.totalPnL)}
            </p>
          </div>
          <div className="summary-card">
            <h4>Win Rate</h4>
            <p className="card-value">
              {summary.totalStrategies > 0 
                ? ((summary.profitableStrategies / summary.totalStrategies) * 100).toFixed(1)
                : 0}%
            </p>
          </div>
        </div>
      )}

      <div className="strategies-section">
        <div className="section-header">
          <h3>Active Strategies</h3>
          <div className="filter-group">
            <label>Filter by Date:</label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
            {filterDate && (
              <button onClick={() => setFilterDate('')} className="btn-clear">
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="strategies-table-container">
          <table className="strategies-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Strategy</th>
                <th>Symbol Combo</th>
                <th>Entry Price</th>
                <th>Current Price</th>
                <th>Margin</th>
                <th>P&L</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredStrategies.map((strategy, index) => (
                <tr key={index}>
                  <td>{strategy.date}</td>
                  <td>{strategy.strategyName}</td>
                  <td className="symbol-combo">{strategy.symbolCombo}</td>
                  <td>{formatCurrency(strategy.entryPrice)}</td>
                  <td>{formatCurrency(strategy.currentPrice)}</td>
                  <td>{formatCurrency(strategy.margin)}</td>
                  <td className={strategy.pnl >= 0 ? 'pnl-positive' : 'pnl-negative'}>
                    {formatCurrency(strategy.pnl)}
                  </td>
                  <td>
                    <span className={`status-badge ${strategy.status}`}>
                      {strategy.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredStrategies.length === 0 && (
            <div className="no-strategies">
              No strategies found. Add a strategy to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StrategyDashboard;
