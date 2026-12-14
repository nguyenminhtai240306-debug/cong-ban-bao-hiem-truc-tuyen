import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CompanyProvider } from './context/CompanyContext';

ReactDOM.createRoot(document.getElementById('app')).render(
  <React.StrictMode>
    <CompanyProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </CompanyProvider>
  </React.StrictMode>
);
