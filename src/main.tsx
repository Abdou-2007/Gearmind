import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import App from './App';
import { bootstrapDb } from './lib/db/bootstrap';
import './styles.css';

async function init() {
  try {
    await bootstrapDb();
  } catch (err) {
    console.error("Failed to bootstrap database:", err);
  } finally {
    const rootEl = document.getElementById('root');
    if (rootEl) {
      ReactDOM.createRoot(rootEl).render(
        <React.StrictMode>
          <BrowserRouter>
            <App />
            <Toaster position="top-right" richColors />
          </BrowserRouter>
        </React.StrictMode>
      );
    }
  }
}

init();

