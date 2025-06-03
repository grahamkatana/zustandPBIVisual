import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDataStore } from "../../stores/dataStore";
import { useNavigationStore } from "../../stores/navigationStore";

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { navigateToPage } = useNavigationStore();
  const { hasData, getDataSummary } = useDataStore();

  const summary = getDataSummary();

  useEffect(() => {
    console.log("🏠 [HomePage] Component rendered");
    console.log("📊 [HomePage] Current data summary:", summary);
  }, [summary]);

  const handleQuickNavigation = (path: string, page: number) => {
    navigate(path);
    navigateToPage(page);
  };

  return (
    <div className="page home-page">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">🚀 Zustand Power BI Visual</h1>
          <p className="hero-subtitle">
            A modern Power BI custom visual built with React, Zustand state
            management, and React Router
          </p>
        </div>
      </div>

      <div className="features-section">
        <h2>✨ Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🏪</div>
            <h3>Zustand State Management</h3>
            <p>
              Centralized state management for all your Power BI data with
              reactive updates and detailed logging
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🧭</div>
            <h3>React Router Navigation</h3>
            <p>
              Smooth navigation between pages with history management and
              URL-based routing
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Real-time Data Detection</h3>
            <p>
              Automatically detects when measures and dimensions are added or
              removed from your visual
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔍</div>
            <h3>Detailed Analytics</h3>
            <p>
              Comprehensive analysis of your data including statistics,
              distributions, and sample values
            </p>
          </div>
        </div>
      </div>

      <div className="status-section">
        <h2>📈 Current Status</h2>

        {!hasData ? (
          <div className="empty-status">
            <div className="empty-icon">📭</div>
            <h3>No Data Connected</h3>
            <p>
              Add dimensions and measures to your visual to see them analyzed in
              real-time!
            </p>
            <div className="getting-started">
              <h4>Getting Started:</h4>
              <ol>
                <li>
                  Drag categorical fields to <strong>📋 Dimensions</strong>
                </li>
                <li>
                  Drag numeric fields to <strong>📈 Measures</strong>
                </li>
                <li>Navigate through the pages to explore your data</li>
              </ol>
            </div>
          </div>
        ) : (
          <div className="data-status">
            <div className="status-summary">
              <div className="summary-card">
                <h3>📊 Data Overview</h3>
                <div className="summary-stats">
                  <div className="stat">
                    <span className="stat-value">
                      {summary.totalDimensions}
                    </span>
                    <span className="stat-label">Dimensions</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">{summary.totalMeasures}</span>
                    <span className="stat-label">Measures</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">
                      {summary.dataPoints.toLocaleString()}
                    </span>
                    <span className="stat-label">Data Points</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="quick-navigation">
              <h3>🧭 Quick Navigation</h3>
              <div className="quick-nav-buttons">
                <button
                  className="quick-nav-btn measures-btn"
                  onClick={() => handleQuickNavigation("/measures", 1)}
                  disabled={summary.totalMeasures === 0}
                >
                  <span className="btn-icon">📈</span>
                  <div className="btn-content">
                    <span className="btn-title">View Measures</span>
                    <span className="btn-subtitle">
                      {summary.totalMeasures} available
                    </span>
                  </div>
                </button>

                <button
                  className="quick-nav-btn dimensions-btn"
                  onClick={() => handleQuickNavigation("/dimensions", 2)}
                  disabled={summary.totalDimensions === 0}
                >
                  <span className="btn-icon">📋</span>
                  <div className="btn-content">
                    <span className="btn-title">View Dimensions</span>
                    <span className="btn-subtitle">
                      {summary.totalDimensions} available
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="tech-section">
        <h2>🛠️ Technology Stack</h2>
        <div className="tech-list">
          <div className="tech-item">
            <span className="tech-name">React 18</span>
            <span className="tech-description">
              Modern UI framework with hooks
            </span>
          </div>
          <div className="tech-item">
            <span className="tech-name">Zustand</span>
            <span className="tech-description">
              Lightweight state management
            </span>
          </div>
          <div className="tech-item">
            <span className="tech-name">React Router</span>
            <span className="tech-description">Client-side routing</span>
          </div>
          <div className="tech-item">
            <span className="tech-name">TypeScript</span>
            <span className="tech-description">Type-safe development</span>
          </div>
          <div className="tech-item">
            <span className="tech-name">Power BI Visual SDK</span>
            <span className="tech-description">
              Native Power BI integration
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
