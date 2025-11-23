import React from 'react';
import './StrategyDetailModal.css';

function StrategyDetailModal({ strategy, onClose }) {
  if (!strategy) return null;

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
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{strategy.strategyName}</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        <div className="modal-body">
          {/* Key Metrics */}
          <div className="detail-section">
            <h3>Key Metrics</h3>
            <div className="metrics-grid">
              <div className="metric-item">
                <span className="metric-label">Margin Required</span>
                <span className="metric-value">{formatCurrency(strategy.margin)}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Risk-Adjusted Return</span>
                <span className="metric-value">{strategy.riskAdjReturn.toFixed(4)}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Return Percentage</span>
                <span className="metric-value positive">{formatPercentage(strategy.returnPercentage)}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Potential Profit</span>
                <span className="metric-value positive">{formatCurrency(strategy.potentialReturn)}</span>
              </div>
            </div>
          </div>

          {/* Strategy Details */}
          <div className="detail-section">
            <h3>Strategy Configuration</h3>
            <div className="info-row">
              <span className="info-label">Symbol Combination:</span>
              <span className="info-value">{strategy.symbolCombo}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Investment Term:</span>
              <span className="info-value">
                <span className="badge">{strategy.termLabel}</span>
              </span>
            </div>
          </div>

          {/* Individual Legs */}
          {strategy.legs && strategy.legs.length > 0 && (
            <div className="detail-section">
              <h3>Individual Legs Analysis</h3>
              <div className="legs-table">
                <table>
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>Qty</th>
                      <th>Symbol</th>
                      <th>Strike</th>
                      <th>Type</th>
                      <th>Entry Price</th>
                      <th>Current Price</th>
                      <th>P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {strategy.legs.map((leg, idx) => (
                      <tr key={idx}>
                        <td>
                          <span className={`badge ${leg.action === 'SELL' ? 'sell-badge' : 'buy-badge'}`}>
                            {leg.action}
                          </span>
                        </td>
                        <td>{leg.quantity}</td>
                        <td><strong>{leg.symbol}</strong></td>
                        <td>{leg.strike}</td>
                        <td>{leg.optionType}</td>
                        <td>{leg.entryPrice ? formatCurrency(leg.entryPrice) : 'N/A'}</td>
                        <td>{leg.currentPrice ? formatCurrency(leg.currentPrice) : 'N/A'}</td>
                        <td className={leg.pnl >= 0 ? 'positive' : 'negative'}>
                          <strong>{leg.pnl ? formatCurrency(leg.pnl) : 'N/A'}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Profit Breakdown */}
          <div className="detail-section">
            <h3>Actual Profit Analysis</h3>
            <div className="profit-breakdown">
              <div className="breakdown-item">
                <span className="breakdown-label">Initial Margin</span>
                <span className="breakdown-value">{formatCurrency(strategy.margin)}</span>
              </div>
              <div className="breakdown-item separator">
                <span className="breakdown-label">Today's Actual P&L</span>
                <span className={`breakdown-value ${strategy.todayPnL >= 0 ? 'positive' : 'negative'}`}>
                  {strategy.todayPnL >= 0 ? '+' : ''} {formatCurrency(strategy.todayPnL || 0)}
                </span>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">Total P&L (Since Nov 10)</span>
                <span className={`breakdown-value ${strategy.totalPnL >= 0 ? 'positive' : 'negative'}`}>
                  {strategy.totalPnL >= 0 ? '+' : ''} {formatCurrency(strategy.totalPnL || 0)}
                </span>
              </div>
              <div className="breakdown-item total">
                <span className="breakdown-label">Current Portfolio Value</span>
                <span className="breakdown-value highlight">
                  {formatCurrency(strategy.margin + (strategy.totalPnL || 0))}
                </span>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">Actual ROI</span>
                <span className={`breakdown-value ${strategy.pnlPercentage >= 0 ? 'positive' : 'negative'}`}>
                  {formatPercentage(strategy.pnlPercentage || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Risk Information */}
          <div className="detail-section risk-section">
            <h3>⚠️ Risk Information</h3>
            <p className="risk-note">
              <strong>Note:</strong> This shows potential returns based on risk-adjusted calculations. 
              Actual profits depend on market conditions, execution timing, and exit strategy. 
              The margin requirement represents the capital needed to deploy this strategy.
            </p>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default StrategyDetailModal;
