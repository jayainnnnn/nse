import React, { useState, useEffect } from 'react';
import { getPortfolio } from '../services/api';
import StrategyDetailModal from '../components/StrategyDetailModal';

function Dashboard() {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStrategy, setSelectedStrategy] = useState(null);

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      const data = await getPortfolio();
      setPortfolio(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching portfolio:', err);
      setError('Failed to load portfolio data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
        <p>Loading portfolio...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  if (!portfolio) {
    return null;
  }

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

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Portfolio Dashboard</h2>
        <p>Overview of your trading portfolio performance</p>
      </div>

      {/* Overall Profit Summary */}
      <div className="profit-summary-card">
        <h3>💰 Overall Portfolio Summary</h3>
        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-label">Total Capital Invested (Margin)</span>
            <span className="summary-value important">{formatCurrency(portfolio.totalMargin || 0)}</span>
            <span className="summary-note">Total advance money deployed</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Today's Profit/Loss</span>
            <span className={`summary-value ${(portfolio.todayProfit || 0) >= 0 ? 'profit' : 'loss'}`}>
              {(portfolio.todayProfit || 0) >= 0 ? '+' : ''}{formatCurrency(portfolio.todayProfit || 0)}
            </span>
            <span className="summary-note">Actual P&L for today</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total P&L (Since Nov 10)</span>
            <span className={`summary-value ${(portfolio.totalPnL || 0) >= 0 ? 'profit' : 'loss'}`}>
              {(portfolio.totalPnL || 0) >= 0 ? '+' : ''}{formatCurrency(portfolio.totalPnL || 0)}
            </span>
            <span className="summary-note">Cumulative profit/loss</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Current Portfolio Value</span>
            <span className="summary-value highlight">
              {formatCurrency((portfolio.totalMargin + (portfolio.totalPnL || 0)) || 0)}
            </span>
            <span className="summary-note">Capital {(portfolio.totalPnL || 0) >= 0 ? '+' : '-'} P&L = Total Value</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Strategies</div>
          <div className="stat-value">
            {portfolio.stats.totalStrategies || 0}
          </div>
          <div className="stat-change">
            All Active
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Short Term Strategies</div>
          <div className="stat-value">
            {portfolio.stats.shortTerm || 0}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Medium Term</div>
          <div className="stat-value">
            {portfolio.stats.mediumTerm || 0}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Long Term</div>
          <div className="stat-value">
            {portfolio.stats.longTerm || 0}
          </div>
        </div>
      </div>

      {/* Strategy Performance Table */}
      <div style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>
          Strategy Performance 
          <span style={{ fontSize: '0.9rem', fontWeight: 'normal', color: '#666', marginLeft: '1rem' }}>
            (Click on any strategy to see detailed analysis)
          </span>
        </h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Strategy Name</th>
                <th>Symbol Combination</th>
                <th>Margin Required</th>
                <th>Today's P&L</th>
                <th>Total P&L</th>
                <th>P&L %</th>
                <th>Term</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.strategies
                .sort((a, b) => b.riskAdjReturn - a.riskAdjReturn)
                .map((strategy, idx) => (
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
                    <td style={{ fontSize: '0.85em' }}>{strategy.symbolCombo}</td>
                    <td>{formatCurrency(strategy.margin)}</td>
                    <td className={strategy.todayPnL >= 0 ? 'positive' : 'negative'}>
                      <strong>{strategy.todayPnL >= 0 ? '+' : ''}{formatCurrency(strategy.todayPnL || 0)}</strong>
                    </td>
                    <td className={strategy.totalPnL >= 0 ? 'positive' : 'negative'}>
                      <strong>{strategy.totalPnL >= 0 ? '+' : ''}{formatCurrency(strategy.totalPnL || 0)}</strong>
                    </td>
                    <td className={strategy.pnlPercentage >= 0 ? 'positive' : 'negative'}>
                      <strong>{formatPercentage(strategy.pnlPercentage || 0)}</strong>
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
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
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

export default Dashboard;
