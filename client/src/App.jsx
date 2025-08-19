import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import TextTranslator from './components/TextTranslator';
import DocumentUploader from './components/DocumentUploader';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/text" element={<TextTranslator />} />
            <Route path="/document" element={<DocumentUploader />} />
            <Route path="/" element={<Navigate to="/text" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;