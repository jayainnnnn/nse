# ✅ KITE API - AUTO-CONFIGURED

## Your Credentials (Already Set Up)

✓ **API Key:** psh8upjjdhvmfqan  
✓ **API Secret:** eew6bqyh6n6ud4nm81i4z6g4lwjuguo0  
✓ **Access Token:** P66Lfzw606bE83Gqx6tXz3dzH8LjZL9j

These are automatically loaded from `backend/.env` file.

## ⚠️ Important: Access Token Expiry

Kite access tokens **expire after 24 hours**. If you see authentication errors:

### Quick Fix:
1. Run the Python script to get a new token:
   ```bash
   python nse_hist.py 2025-11-01 2025-11-19
   ```

2. When prompted, login and get the new access token

3. Update `backend/.env`:
   ```env
   KITE_ACCESS_TOKEN=your_new_token_here
   ```

4. Restart backend:
   ```bash
   cd backend
   npm start
   ```

## 🚀 Quick Start

No login needed! Just:

```bash
# Start the app
start.bat

# Go to http://localhost:3000
# Check "Kite Login" page to verify connection
# Go to "Strategies" and click "Update Current Prices"
```

## ✓ Everything is Pre-configured

- Backend automatically uses your credentials
- No need to enter API key/secret manually
- Token is already in the .env file
- Just use the app!

## 🔧 If Token Expired

The token `P66Lfzw606bE83Gqx6tXz3dzH8LjZL9j` might be expired. To get a new one:

1. The Python script (`nse_hist.py`) already has your credentials
2. Just run it and follow the login flow
3. It will print the new token
4. Update the token in `backend/.env`

That's it! No more manual credential entry needed.
