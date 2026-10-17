import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import { setupViewportAndTouchLock } from './core';
import './styles.css';

setupViewportAndTouchLock();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
