import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import App from './App';
import { bootstrapDb } from './lib/db/bootstrap';
import './styles.css';

bootstrapDb().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </React.StrictMode>
  );
}).catch((err) => {
  console.error("Failed to bootstrap database:", err);
});
