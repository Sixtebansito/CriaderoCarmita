import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/gloock';
import '@fontsource-variable/hanken-grotesk';
import 'bootstrap-icons/font/bootstrap-icons.min.css';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
