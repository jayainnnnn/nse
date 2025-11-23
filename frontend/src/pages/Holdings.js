import React, { useState, useEffect } from 'react';
import { getPortfolio } from '../services/api';
import StrategyDetailModal from '../components/StrategyDetailModal';

function Holdings() {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'short', 'medium', 'long'
  const [sortBy, setSortBy] = useState('riskAdjReturn'); // 'riskAdjReturn', 'potentialReturn', 'strategyName', 'margin'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc', 'desc'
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

  const getFilteredStrategies = () => {
    if (!portfolio) return [];
    
    let filtered = [...portfolio.strategies];
    
    // Apply filter
    if (filter !== 'all') {
      filtered = filtered.filter(s => s.term === filter.charAt(0));
    }
    
    // Apply sort
    filtered.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      
      if (sortBy === 'strategyName') {
        return sortOrder === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });
    
    return filtered;
  };

  const strategies = getFilteredStrategies();

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
        <p>Loading holdings...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Strategy Holdings</h2>
        <p>Detailed view of all your strategy positions</p>
      </div>

      {/* Filters */}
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
        
        <div>
          <label style={{ marginRight: '0.5rem', fontWeight: '500' }}>Sort By:</label>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            <option value="riskAdjReturn">Risk-Adj Return</option>
            <option value="potentialReturn">Potential Return</option>
            <option value="strategyName">Strategy Name</option>
            <option value="margin">Margin Required</option>
          </select>
        </div>
        
        <div>
          <label style={{ marginRight: '0.5rem', fontWeight: '500' }}>Order:</label>
          <select 
            value={sortOrder} 
            onChange={(e) => setSortOrder(e.target.value)}
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>
      </div>

      {/* Strategy Holdings Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Strategy Name</th>
              <th>Symbol Combination</th>
              <th>Margin</th>
              <th>Risk-Adj Return</th>
              <th>Return %</th>
              <th>Potential Profit</th>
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
                <td style={{ fontSize: '0.85em', maxWidth: '400px' }}>{strategy.symbolCombo}</td>
                <td>{formatCurrency(strategy.margin)}</td>
                <td><strong>{strategy.riskAdjReturn.toFixed(4)}</strong></td>
                <td className="positive">
                  <strong>{formatPercentage(strategy.returnPercentage)}</strong>
                </td>
                <td className="positive">
                  <strong>{formatCurrency(strategy.potentialReturn)}</strong>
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
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {strategies.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
            No strategies found matching the selected filter.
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

export default Holdings;
