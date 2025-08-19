import React, { useState } from 'react';
import axios from 'axios';

function TextTranslator() {
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('english');
  const [targetLang, setTargetLang] = useState('somali');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Function to swap languages
  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(translatedText);
    setTranslatedText('');
  };

  // Handle translation submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!inputText.trim()) {
      setError('Please enter text to translate');
      return;
    }
    
    setError('');
    setIsLoading(true);
    
    try {
      const response = await axios.post('/api/translate', {
        text: inputText,
        sourceLang,
        targetLang
      });
      
      if (response.data.success) {
        setTranslatedText(response.data.translatedText);
      } else {
        setError(response.data.message || 'Translation failed');
      }
    } catch (error) {
      console.error('Translation error:', error);
      setError(error.response?.data?.message || 'An error occurred during translation');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="text-translator">
      <div className="card">
        <h2 className="card-title">Text Translation</h2>
        
        {error && (
          <div className="error-message" style={{ color: 'red', marginBottom: '1rem' }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="language-selector">
            <button
              type="button"
              className={`language-btn ${sourceLang === 'english' ? 'active' : ''}`}
              onClick={() => setSourceLang('english')}
            >
              English
            </button>
            <button
              type="button"
              className={`language-btn ${sourceLang === 'somali' ? 'active' : ''}`}
              onClick={() => setSourceLang('somali')}
            >
              Somali
            </button>
          </div>
          
          <div className="form-group">
            <label htmlFor="inputText" className="form-label">Enter text to translate:</label>
            <textarea
              id="inputText"
              className="form-control"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Enter ${sourceLang === 'english' ? 'English' : 'Somali'} text here...`}
              disabled={isLoading}
            />
          </div>
          
          <button 
            type="button" 
            className="btn-swap" 
            onClick={swapLanguages} 
            disabled={isLoading || !translatedText}
            title="Swap languages"
          >
            ⇅
          </button>
          
          <div className="language-selector">
            <button
              type="button"
              className={`language-btn ${targetLang === 'english' ? 'active' : ''}`}
              onClick={() => setTargetLang('english')}
            >
              English
            </button>
            <button
              type="button"
              className={`language-btn ${targetLang === 'somali' ? 'active' : ''}`}
              onClick={() => setTargetLang('somali')}
            >
              Somali
            </button>
          </div>
          
          <div className="form-group" style={{ textAlign: 'center' }}>
            <button type="submit" className="btn" disabled={isLoading || !inputText.trim()}>
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Translating...
                </>
              ) : (
                'Translate'
              )}
            </button>
          </div>
        </form>
        
        {translatedText && (
          <div className="result-area">
            <h3 className="result-heading">
              {targetLang === 'english' ? 'English' : 'Somali'} Translation:
            </h3>
            <p className="result-text">{translatedText}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default TextTranslator;