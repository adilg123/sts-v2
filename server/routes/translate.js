const express = require('express');
const router = express.Router();
const { translateText } = require('../utils/nllb');

/**
 * @route POST /api/translate
 * @description Translate text between English and Somali
 * @body {string} text - Text to translate
 * @body {string} sourceLang - Source language ('english' or 'somali')
 * @body {string} targetLang - Target language ('english' or 'somali')
 * @returns {Object} - Object containing translated text
 */
router.post('/', async (req, res) => {
  try {
    const { text, sourceLang, targetLang } = req.body;
    
    // Validate input
    if (!text || !sourceLang || !targetLang) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: text, sourceLang, and targetLang are required'
      });
    }
    
    if (sourceLang === targetLang) {
      return res.status(400).json({
        success: false,
        message: 'Source and target languages must be different'
      });
    }
    
    // Perform translation
    const translatedText = await translateText(text, sourceLang, targetLang);
    
    // Return translated text
    res.json({
      success: true,
      sourceLang,
      targetLang,
      originalText: text,
      translatedText
    });
  } catch (error) {
    console.error('Translation route error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Translation failed'
    });
  }
});

module.exports = router;