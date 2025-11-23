# Trading Portfolio Frontend

React-based frontend for the Trading Portfolio Management System.

## Installation

```bash
npm install
```

## Running the Application

Development mode:
```bash
npm start
```

The app will run on [http://localhost:3000](http://localhost:3000)

Build for production:
```bash
npm run build
```

## Features

### Dashboard
- Portfolio overview with total value, P&L, and performance metrics
- Top performing trades display
- Real-time statistics

### Holdings
- Detailed view of all positions
- Filter by active/inactive status
- Sort by P&L, percentage, or symbol
- Shows max profit and max loss potential for each trade

### Trades
- Complete list of all trading strategies
- Enable/disable trades with one click
- Search by symbol or strategy name
- Filter by status

### Upload Data
- Upload CSV/Excel files for daily price data
- Upload CSV/Excel files for strategy data
- Automatic deduplication
- Append new data to existing files

## Configuration

The frontend connects to the backend API at `http://localhost:5000` by default. To change this, create a `.env` file:

```
REACT_APP_API_URL=http://your-backend-url/api
```

## Project Structure

```
src/
├── pages/          # Main page components
│   ├── Dashboard.js
│   ├── Holdings.js
│   ├── Trades.js
│   └── Upload.js
├── services/       # API service layer
│   └── api.js
├── App.js          # Main app component with routing
├── App.css         # Global styles
└── index.js        # Entry point
```
