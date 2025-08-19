import React from 'react';

function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} Somali Translation Services (STS)</p>
      <p>Powered by NLLB Technology</p>
    </footer>
  );
}

export default Footer;