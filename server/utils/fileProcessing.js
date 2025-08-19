const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { translateText } = require('./nllb');

/**
 * Extract text from a PDF file
 * 
 * @param {string} filePath - Path to the PDF file
 * @returns {Promise<string>} - Extracted text
 */
async function extractTextFromPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('Failed to extract text from PDF');
  }
}

/**
 * Extract text from a DOCX file
 * 
 * @param {string} filePath - Path to the DOCX file
 * @returns {Promise<string>} - Extracted text
 */
async function extractTextFromDOCX(filePath) {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (error) {
    console.error('Error extracting text from DOCX:', error);
    throw new Error('Failed to extract text from DOCX');
  }
}

/**
 * Process a document file for translation
 * 
 * @param {string} filePath - Path to the document file
 * @param {string} fileType - Type of the file (pdf or docx)
 * @param {string} sourceLang - Source language
 * @param {string} targetLang - Target language
 * @returns {Promise<string>} - Translated text
 */
async function processDocumentFile(filePath, fileType, sourceLang, targetLang) {
  try {
    let extractedText;
    
    // Extract text based on file type
    if (fileType.toLowerCase() === 'pdf') {
      extractedText = await extractTextFromPDF(filePath);
    } else if (fileType.toLowerCase() === 'docx') {
      extractedText = await extractTextFromDOCX(filePath);
    } else {
      throw new Error('Unsupported file type');
    }
    
    // Break text into manageable chunks for translation
    // (NLLB has token limits for translation)
    const chunks = splitTextIntoChunks(extractedText, 500); // 500 words per chunk
    
    // Translate each chunk
    const translatedChunks = [];
    for (const chunk of chunks) {
      if (chunk.trim()) {
        const translatedChunk = await translateText(chunk, sourceLang, targetLang);
        translatedChunks.push(translatedChunk);
      }
    }
    
    // Combine translated chunks
    return translatedChunks.join('\n\n');
  } catch (error) {
    console.error('Document processing error:', error);
    throw new Error('Failed to process document: ' + error.message);
  }
}

/**
 * Split text into chunks based on word count
 * 
 * @param {string} text - Text to split
 * @param {number} wordsPerChunk - Maximum words per chunk
 * @returns {string[]} - Array of text chunks
 */
function splitTextIntoChunks(text, wordsPerChunk) {
  const words = text.split(/\s+/);
  const chunks = [];
  
  for (let i = 0; i < words.length; i += wordsPerChunk) {
    chunks.push(words.slice(i, i + wordsPerChunk).join(' '));
  }
  
  return chunks;
}

module.exports = {
  processDocumentFile,
  extractTextFromPDF,
  extractTextFromDOCX
};