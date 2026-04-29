import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../App';
import './styles.css';

if (typeof globalThis.global === 'undefined') {
  globalThis.global = globalThis;
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
