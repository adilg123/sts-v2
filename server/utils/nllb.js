const axios = require('axios');

// Language codes for NLLB
const LANGUAGE_CODES = {
  english: 'eng_Latn',
  somali: 'som_Latn'
};

/**
 * Translates text using the NLLB model from Hugging Face
 * 
 * @param {string} text - Text to translate
 * @param {string} sourceLang - Source language ('english' or 'somali')
 * @param {string} targetLang - Target language ('english' or 'somali')
 * @returns {Promise<string>} - Translated text
 */
async function translateText(text, sourceLang, targetLang) {
  try {
    const sourceCode = LANGUAGE_CODES[sourceLang.toLowerCase()];
    const targetCode = LANGUAGE_CODES[targetLang.toLowerCase()];
    
    if (!sourceCode || !targetCode) {
      throw new Error('Invalid language selection');
    }

    const response = await axios.post(
      'https://api-inference.huggingface.co/models/facebook/nllb-200-distilled-600M',
      {
        inputs: text,
        parameters: {
          source_lang: sourceCode,
          target_lang: targetCode
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Check if the response contains translated text
    if (response.data && response.data[0] && response.data[0].translation_text) {
      return response.data[0].translation_text;
    } else {
      throw new Error('Translation failed: Unexpected response format');
    }
  } catch (error) {
    console.error('Translation error:', error);
    
    // If the model is loading, inform the client
    if (error.response && error.response.data && error.response.data.error) {
      if (error.response.data.error.includes('Model is loading')) {
        throw new Error('The translation model is currently loading. Please try again in a few moments.');
      }
    }
    
    throw new Error('Translation failed: ' + (error.message || 'Unknown error'));
  }
}

module.exports = {
  translateText,
  LANGUAGE_CODES
};