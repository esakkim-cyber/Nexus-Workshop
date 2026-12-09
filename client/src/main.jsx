import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { NotificationsProvider } from './context/NotificationsContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <NotificationsProvider>
            <App />
          </NotificationsProvider>
          <Toaster
            position="top-right"
            gutter={10}
            containerClassName="!top-20"
            toastOptions={{
              duration: 3200,
              className:
                '!rounded-2xl !border !border-white/60 !bg-white/85 !px-4 !py-3 !text-sm !font-medium !text-slate-800 !shadow-glass backdrop-blur-xl dark:!border-white/10 dark:!bg-slate-900/85 dark:!text-slate-100',
              success: {
                iconTheme: { primary: '#10b981', secondary: '#ffffff' },
              },
              error: {
                iconTheme: { primary: '#f43f5e', secondary: '#ffffff' },
              },
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
