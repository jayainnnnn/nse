import React, { useState, useEffect } from 'react';
import { getPortfolio } from '../services/api';
import StrategyDetailModal from '../components/StrategyDetailModal';

function Trades() {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStrategy, setSelectedStrategy] = useState(null);

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      const data = await getPortfolio();
      setPortfolio(data);
    } catch (err) {
      console.error('Error fetching portfolio:', err);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredStrategies = () => {
    if (!portfolio) return [];
    
    let filtered = [...portfolio.strategies];
    
    // Apply term filter
    if (filter !== 'all') {
      filtered = filtered.filter(s => s.term === filter.charAt(0));
    }
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(s => 
        (s.strategyName && s.strategyName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (s.symbolCombo && s.symbolCombo.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    return filtered;
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const strategies = getFilteredStrategies();

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
        <p>Loading strategies...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Strategy Management</h2>
        <p>View and analyze all your trading strategies</p>
      </div>

      {/* Quick Stats */}
      {portfolio && (
        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          <div className="stat-card">
            <div className="stat-label">Total Strategies</div>
            <div className="stat-value">{portfolio.strategies.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Margin</div>
            <div className="stat-value">{formatCurrency(portfolio.totalMargin)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Expected Profit</div>
            <div className="stat-value positive">{formatCurrency(portfolio.totalReturn)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg ROI</div>
            <div className="stat-value positive">{formatPercentage(portfolio.avgReturn)}</div>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <label style={{ marginRight: '0.5rem', fontWeight: '500' }}>Filter by Term:</label>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            <option value="all">All Terms</option>
            <option value="short">Short Term</option>
            <option value="medium">Medium Term</option>
            <option value="long">Long Term</option>
          </select>
        </div>
        
        <div style={{ flex: 1, maxWidth: '400px' }}>
          <input
            type="text"
            placeholder="Search by strategy name or symbols..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%',
              padding: '0.5rem',
              borderRadius: '4px',
              border: '1px solid #ddd'
            }}
          />
        </div>
      </div>

      {/* Strategies Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Strategy</th>
              <th>Symbols</th>
              <th>Margin</th>
              <th>Risk-Adj Return</th>
              <th>Expected Profit</th>
              <th>ROI %</th>
              <th>Term</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {strategies.map((strategy, idx) => (
              <tr 
                key={strategy.id}
                className="clickable-row"
                onClick={() => setSelectedStrategy(strategy)}
                style={{ cursor: 'pointer' }}
              >
                <td>{idx + 1}</td>
                <td>
                  <strong>{strategy.strategyName}</strong>
                </td>
                <td style={{ fontSize: '0.85em', maxWidth: '300px' }}>
                  {strategy.symbolCombo}
                </td>
                <td>{formatCurrency(strategy.margin)}</td>
                <td><strong>{strategy.riskAdjReturn.toFixed(4)}</strong></td>
                <td className="positive">
                  <strong>{formatCurrency(strategy.potentialReturn)}</strong>
                </td>
                <td className="positive">
                  <strong>{formatPercentage(strategy.returnPercentage)}</strong>
                </td>
                <td>
                  <span className="badge">{strategy.termLabel}</span>
                </td>
                <td>
                  <button 
                    className="btn-view-details"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedStrategy(strategy);
                    }}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {strategies.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
            {searchTerm || filter !== 'all' 
              ? 'No strategies found matching your filters.' 
              : 'No strategies available.'}
          </div>
        )}
      </div>

      {/* Strategy Detail Modal */}
      {selectedStrategy && (
        <StrategyDetailModal 
          strategy={selectedStrategy} 
          onClose={() => setSelectedStrategy(null)} 
        />
      )}
    </div>
  );
}

export default Trades;
