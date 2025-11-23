# Trading Portfolio Backend

Backend server for the Trading Portfolio Management System.

## Installation

```bash
npm install
```

## Running the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will run on port 5000 by default.

## API Endpoints

### Portfolio
- `GET /api/portfolio` - Get portfolio overview with all holdings
- `GET /api/portfolio/stats` - Get portfolio statistics

### Trades
- `GET /api/trades` - Get all trades
- `PATCH /api/trades/:id/toggle` - Toggle trade status (enable/disable)
- `PUT /api/trades/:id` - Update trade details

### File Upload
- `POST /api/upload/file` - Upload and append CSV/Excel files
  - Form data: `file` (file), `fileType` ('daily_data' or 'strategy_data')

## Environment Variables

Create a `.env` file (optional):
```
PORT=5000
```
