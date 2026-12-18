import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import './index.css'
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import ScrollToTop from "./components/common/ScrollToTop";

import { ThemeProvider } from "./context/ThemeContext";

import { SecurityLogsProvider } from "./context/SecurityLogsContext";
import { InternalAccountsProvider } from "./context/InternalAccountsContext";
import { SystemSettingsProvider } from "./context/SystemSettingsContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <NotificationProvider>
          <ScrollToTop />
          <SystemSettingsProvider>
            <SecurityLogsProvider>
              <InternalAccountsProvider>
                <App />
              </InternalAccountsProvider>
            </SecurityLogsProvider>
          </SystemSettingsProvider>
        </NotificationProvider>
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
);