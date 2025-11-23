const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

class DataFetchService {
  constructor() {
    this.scriptsPath = path.join(__dirname, '../..');
  }

  // Fetch NSE historical data
  async fetchNSEData(startDate, endDate, symbols = null) {
    return new Promise((resolve, reject) => {
      const pythonScript = path.join(this.scriptsPath, 'nse_hist.py');
      
      // Pass dates as arguments to Python script
      const args = [pythonScript, startDate, endDate];
      if (symbols) {
        args.push(JSON.stringify(symbols));
      }

      const pythonProcess = spawn('python', args, {
        env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
      });
      
      let output = '';
      let errorOutput = '';

      pythonProcess.stdout.on('data', (data) => {
        output += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code === 0) {
          resolve({
            success: true,
            message: 'NSE data fetched successfully',
            output: output
          });
        } else {
          reject(new Error(`Python script failed: ${errorOutput || output}`));
        }
      });
    });
  }

  // Fetch NFO historical data
  async fetchNFOData(startDate, endDate, symbols = null) {
    return new Promise((resolve, reject) => {
      const pythonScript = path.join(this.scriptsPath, 'nfo_hist.py');
      
      const args = [pythonScript, startDate, endDate];
      if (symbols) {
        args.push(JSON.stringify(symbols));
      }

      const pythonProcess = spawn('python', args, {
        env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
      });
      
      let output = '';
      let errorOutput = '';

      pythonProcess.stdout.on('data', (data) => {
        output += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code === 0) {
          resolve({
            success: true,
            message: 'NFO data fetched successfully',
            output: output
          });
        } else {
          reject(new Error(`Python script failed: ${errorOutput || output}`));
        }
      });
    });
  }

  // Merge NSE and NFO data
  async mergeData() {
    return new Promise((resolve, reject) => {
      const pythonScript = path.join(this.scriptsPath, 'merge_nse_nfo.py');
      
      const pythonProcess = spawn('python', [pythonScript]);
      
      let output = '';
      let errorOutput = '';

      pythonProcess.stdout.on('data', (data) => {
        output += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code === 0) {
          resolve({
            success: true,
            message: 'Data merged successfully',
            output: output
          });
        } else {
          reject(new Error(`Merge failed: ${errorOutput || output}`));
        }
      });
    });
  }

  // Fetch and merge complete data for date range
  async fetchCompleteData(startDate, endDate) {
    try {
      console.log(`Fetching data from ${startDate} to ${endDate}...`);
      
      // Fetch NSE data
      const nseResult = await this.fetchNSEData(startDate, endDate);
      console.log('NSE data fetched:', nseResult.message);
      
      // Fetch NFO data
      const nfoResult = await this.fetchNFOData(startDate, endDate);
      console.log('NFO data fetched:', nfoResult.message);
      
      // Merge data
      const mergeResult = await this.mergeData();
      console.log('Data merged:', mergeResult.message);
      
      return {
        success: true,
        message: 'Complete data fetched and merged successfully',
        nse: nseResult,
        nfo: nfoResult,
        merged: mergeResult
      };
    } catch (error) {
      console.error('Data fetch error:', error);
      throw error;
    }
  }

  // Read merged data
  async getMergedData() {
    try {
      const mergedFilePath = path.join(this.scriptsPath, 'nse_nfo_mapping.csv');
      const exists = await fs.access(mergedFilePath).then(() => true).catch(() => false);
      
      if (!exists) {
        throw new Error('Merged data file not found. Please fetch data first.');
      }

      const data = await fs.readFile(mergedFilePath, 'utf-8');
      return data;
    } catch (error) {
      console.error('Error reading merged data:', error);
      throw error;
    }
  }

  // Get available data files
  async getAvailableDataFiles() {
    try {
      const files = await fs.readdir(this.scriptsPath);
      
      const dataFiles = files.filter(file => 
        file.endsWith('.csv') && 
        (file.includes('nse') || file.includes('nfo') || file.includes('data'))
      );

      const fileDetails = await Promise.all(
        dataFiles.map(async (file) => {
          const filePath = path.join(this.scriptsPath, file);
          const stats = await fs.stat(filePath);
          return {
            name: file,
            path: filePath,
            size: stats.size,
            modified: stats.mtime
          };
        })
      );

      return fileDetails;
    } catch (error) {
      console.error('Error reading data files:', error);
      throw error;
    }
  }
}

module.exports = new DataFetchService();
