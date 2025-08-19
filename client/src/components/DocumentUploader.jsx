import React, { useState, useRef } from 'react';
import axios from 'axios';

function DocumentUploader() {
  const [file, setFile] = useState(null);
  const [sourceLang, setSourceLang] = useState('english');
  const [targetLang, setTargetLang] = useState('somali');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const fileInputRef = useRef(null);

  // Handle file selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Check if file is PDF or DOCX
      const fileType = selectedFile.type;
      if (
        fileType === 'application/pdf' || 
        fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        setFile(selectedFile);
        setError('');
      } else {
        setFile(null);
        setError('Please select a PDF or DOCX file');
      }
    }
  };

  // Handle file drop
  const handleDrop = (e) => {
    e.preventDefault();
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      // Check if file is PDF or DOCX
      const fileType = droppedFile.type;
      if (
        fileType === 'application/pdf' || 
        fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        setFile(droppedFile);
        setError('');
      } else {
        setFile(null);
        setError('Please select a PDF or DOCX file');
      }
    }
  };

  // Prevent default behavior for drag events
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // Handle document translation
  const handleTranslate = async () => {
    if (!file) {
      setError('Please select a file to translate');
      return;
    }
    
    if (sourceLang === targetLang) {
      setError('Source and target languages must be different');
      return;
    }
    
    setError('');
    setIsLoading(true);
    setTranslatedText('');
    
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('sourceLang', sourceLang);
      formData.append('targetLang', targetLang);
      
      const response = await axios.post('/api/document', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        setTranslatedText(response.data.translatedText);
      } else {
        setError(response.data.message || 'Document translation failed');
      }
    } catch (error) {
      console.error('Document translation error:', error);
      setError(error.response?.data?.message || 'An error occurred during translation');
    } finally {
      setIsLoading(false);
    }
  };

  // Function to download translated text as a file
  const downloadTranslatedText = () => {
    if (!translatedText) return;
    
    const fileName = `translated_${targetLang === 'english' ? 'english' : 'somali'}_${Date.now()}.txt`;
    const blob = new Blob([translatedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="document-uploader">
      <div className="card">
        <h2 className="card-title">Document Translation</h2>
        
        {error && (
          <div className="error-message" style={{ color: 'red', marginBottom: '1rem' }}>
            {error}
          </div>
        )}
        
        <div className="form-group">
          <label className="form-label">Select source language:</label>
          <div className="language-selector">
            <button
              type="button"
              className={`language-btn ${sourceLang === 'english' ? 'active' : ''}`}
              onClick={() => setSourceLang('english')}
              disabled={isLoading}
            >
              English
            </button>
            <button
              type="button"
              className={`language-btn ${sourceLang === 'somali' ? 'active' : ''}`}
              onClick={() => setSourceLang('somali')}
              disabled={isLoading}
            >
              Somali
            </button>
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">Select target language:</label>
          <div className="language-selector">
            <button
              type="button"
              className={`language-btn ${targetLang === 'english' ? 'active' : ''}`}
              onClick={() => setTargetLang('english')}
              disabled={isLoading}
            >
              English
            </button>
            <button
              type="button"
              className={`language-btn ${targetLang === 'somali' ? 'active' : ''}`}
              onClick={() => setTargetLang('somali')}
              disabled={isLoading}
            >
              Somali
            </button>
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">Upload document (PDF or DOCX):</label>
          <div 
            className="file-upload-container"
            onClick={() => fileInputRef.current.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input
              type="file"
              ref={fileInputRef}
              className="file-upload-input"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              disabled={isLoading}
            />
            <div>
              <p>Click to browse or drag & drop</p>
              <p>Supports PDF and DOCX files (Max 10MB)</p>
            </div>
          </div>
          
          {file && (
            <div className="file-info">
              Selected file: {file.name}
            </div>
          )}
        </div>
        
        <div className="form-group" style={{ textAlign: 'center' }}>
          <button 
            type="button" 
            className="btn" 
            onClick={handleTranslate}
            disabled={isLoading || !file}
          >
            {isLoading ? (
              <>
                <span className="spinner"></span>
                Translating...
              </>
            ) : (
              'Translate Document'
            )}
          </button>
        </div>
        
        {translatedText && (
          <div className="result-area">
            <h3 className="result-heading">
              {targetLang === 'english' ? 'English' : 'Somali'} Translation:
            </h3>
            <p className="result-text">{translatedText}</p>
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button 
                type="button" 
                className="btn" 
                onClick={downloadTranslatedText}
              >
                Download Translation
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DocumentUploader;