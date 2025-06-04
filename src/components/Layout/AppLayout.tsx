import React from "react";
import { Navigation } from "./Navigation";
import { CustomRouter } from "../Router/CustomRouter";
import { useDataSync } from "../../hooks/useDataSync";

interface AppLayoutProps {
  viewport: { width: number; height: number };
}

export const AppLayout: React.FC<AppLayoutProps> = ({ viewport }) => {
  const { isLoading, error } = useDataSync();

  return (
    <div
      className="app-layout"
      style={{
        width: viewport.width,
        height: viewport.height,
        display: "flex",
        flexDirection: "column",
        fontFamily: "Segoe UI, sans-serif",
        backgroundColor: "#f8f9fa",
      }}
    >
      <Navigation />

      <main className="main-content">
        {isLoading && (
          <div className="loading-overlay">
            <div className="loading-spinner">⏳ Loading...</div>
          </div>
        )}

        {error && (
          <div className="error-banner">
            <span className="error-icon">⚠️</span>
            <span className="error-message">{error}</span>
          </div>
        )}

        <CustomRouter viewport={viewport} />
      </main>
    </div>
  );
};
