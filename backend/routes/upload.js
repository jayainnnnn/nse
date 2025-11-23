const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
const { format } = require('fast-csv');
const XLSX = require('xlsx');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.csv' || ext === '.xlsx' || ext === '.xls') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and Excel files are allowed'));
    }
  }
});

// Upload and append CSV/Excel files
router.post('/file', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileType = req.body.fileType; // 'daily_data' or 'strategy_data'
    const uploadedFilePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();

    if (fileType === 'daily_data') {
      await appendDailyData(uploadedFilePath, ext);
    } else if (fileType === 'strategy_data') {
      await appendStrategyData(uploadedFilePath, ext);
    } else {
      fs.unlinkSync(uploadedFilePath);
      return res.status(400).json({ error: 'Invalid file type specified' });
    }

    // Clean up uploaded file
    fs.unlinkSync(uploadedFilePath);

    res.json({ 
      success: true, 
      message: `${fileType} updated successfully`,
      filename: req.file.originalname
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Failed to upload and process file' });
  }
});

// Helper function to append daily data
async function appendDailyData(uploadedFilePath, ext) {
  const targetPath = path.join(__dirname, '../../../Daily_data.csv');
  
  // Read new data
  let newData = [];
  if (ext === '.csv') {
    newData = await readCSV(uploadedFilePath);
  } else {
    newData = readExcel(uploadedFilePath);
  }

  // Read existing data to avoid duplicates
  let existingData = [];
  if (fs.existsSync(targetPath)) {
    existingData = await readCSV(targetPath);
  }

  // Create a Set of existing records (using date+trading_symbol as key)
  const existingKeys = new Set(
    existingData.map(row => `${row.date}_${row.trading_symbol}`)
  );

  // Filter out duplicates
  const uniqueNewData = newData.filter(row => {
    const key = `${row.date}_${row.trading_symbol}`;
    return !existingKeys.has(key);
  });

  if (uniqueNewData.length === 0) {
    return; // No new data to append
  }

  // Append to CSV
  const allData = [...existingData, ...uniqueNewData];
  await writeCSV(targetPath, allData);
}

// Helper function to append strategy data
async function appendStrategyData(uploadedFilePath, ext) {
  const targetPath = path.join(__dirname, '../../../strategy_data.xlsx');
  
  // Read new data
  let newData = [];
  if (ext === '.csv') {
    newData = await readCSV(uploadedFilePath);
  } else {
    newData = readExcel(uploadedFilePath);
  }

  // Read existing data
  let existingData = [];
  if (fs.existsSync(targetPath)) {
    existingData = readExcel(targetPath);
  }

  // Append new data
  const allData = [...existingData, ...newData];
  
  // Ensure each trade has an ID
  allData.forEach((row, index) => {
    if (!row.id && !row.trade_id) {
      row.id = index + 1;
    }
    // Ensure should_trade column exists
    if (row.should_trade === undefined) {
      row.should_trade = 1;
    }
  });

  // Write to Excel
  const worksheet = XLSX.utils.json_to_sheet(allData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Strategies');
  XLSX.writeFile(workbook, targetPath);
}

// Helper function to read CSV
function readCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

// Helper function to read Excel
function readExcel(filePath) {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  return XLSX.utils.sheet_to_json(worksheet);
}

// Helper function to write CSV
function writeCSV(filePath, data) {
  return new Promise((resolve, reject) => {
    const writeStream = fs.createWriteStream(filePath);
    const csvStream = format({ headers: true });
    
    csvStream.pipe(writeStream);
    
    data.forEach(row => csvStream.write(row));
    csvStream.end();
    
    writeStream.on('finish', resolve);
    writeStream.on('error', reject);
  });
}

module.exports = router;
