const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { processDocumentFile } = require('../utils/fileProcessing');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    // Create the directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const extension = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + extension);
  }
});

// File filter to only accept PDF and DOCX files
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.docx'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and DOCX files are allowed'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

/**
 * @route POST /api/document
 * @description Translate a document (PDF or DOCX) between English and Somali
 * @param {file} document - Document file to translate
 * @param {string} sourceLang - Source language ('english' or 'somali')
 * @param {string} targetLang - Target language ('english' or 'somali')
 * @returns {Object} - Object containing translated text
 */
router.post('/', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }
    
    const { sourceLang, targetLang } = req.body;
    
    // Validate language parameters
    if (!sourceLang || !targetLang) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: sourceLang and targetLang are required'
      });
    }
    
    if (sourceLang === targetLang) {
      return res.status(400).json({
        success: false,
        message: 'Source and target languages must be different'
      });
    }
    
    // Determine file type from extension
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    const fileType = fileExtension === '.pdf' ? 'pdf' : 'docx';
    
    // Process the document
    const translatedText = await processDocumentFile(
      req.file.path,
      fileType,
      sourceLang,
      targetLang
    );
    
    // Clean up the uploaded file
    fs.unlink(req.file.path, (err) => {
      if (err) console.error('Error deleting file:', err);
    });
    
    // Return the translated text
    res.json({
      success: true,
      sourceLang,
      targetLang,
      fileName: req.file.originalname,
      translatedText
    });
  } catch (error) {
    console.error('Document translation error:', error);
    
    // Clean up the uploaded file if it exists
    if (req.file && req.file.path) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message || 'Document translation failed'
    });
  }
});

module.exports = router;