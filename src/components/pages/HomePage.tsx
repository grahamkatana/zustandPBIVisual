import React, { useEffect } from "react";
import { useRouterStore } from "../../stores/routerStore";
import { useDataStore } from "../../stores/dataStore";

interface HomePageProps {
  viewport: { width: number; height: number };
}

export const HomePage: React.FC<HomePageProps> = ({ viewport }) => {
  const { navigateTo } = useRouterStore();
  const { hasData, getDataSummary } = useDataStore();

  const summary = getDataSummary();

  useEffect(() => {
    console.log("🏠 [HomePage] Component rendered with custom router");
    console.log("📊 [HomePage] Current data summary:", summary);
  }, [summary]);

  const handleQuickNavigation = (routeId: string) => {
    console.log(`🏠 [HomePage] Quick navigation to: ${routeId}`);
    navigateTo(routeId);
  };

  return (
    <div className="page home-page">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">🚀 Custom Router Power BI Visual</h1>
          <p className="hero-subtitle">
            A modern Power BI visual with custom routing, Zustand state
            management, and React components
          </p>
        </div>
      </div>

      <div className="features-section">
        <h2>✨ Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🧭</div>
            <h3>Custom Router</h3>
            <p>
              Iframe-compatible routing system built specifically for Power BI's
              sandboxed environment
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🏪</div>
            <h3>Zustand State Management</h3>
            <p>
              Lightweight, reactive state management with automatic data
              synchronization
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Real-time Data Analysis</h3>
            <p>
              Automatic detection and analysis of Power BI measures and
              dimensions
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>High Performance</h3>
            <p>
              Optimized for Power BI's constrained environment with minimal
              memory footprint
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
              Add dimensions and measures to your visual to start exploring!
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
                <li>Use the navigation above to explore your data</li>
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
                  onClick={() => handleQuickNavigation("measures")}
                  disabled={summary.totalMeasures === 0}
                >
                  <span className="btn-icon">📈</span>
                  <div className="btn-content">
                    <span className="btn-title">Analyze Measures</span>
                    <span className="btn-subtitle">
                      {summary.totalMeasures} available
                    </span>
                  </div>
                </button>

                <button
                  className="quick-nav-btn dimensions-btn"
                  onClick={() => handleQuickNavigation("dimensions")}
                  disabled={summary.totalDimensions === 0}
                >
                  <span className="btn-icon">📋</span>
                  <div className="btn-content">
                    <span className="btn-title">Explore Dimensions</span>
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
            <span className="tech-name">Custom Router</span>
            <span className="tech-description">
              State-based routing for Power BI
            </span>
          </div>
          <div className="tech-item">
            <span className="tech-name">Zustand</span>
            <span className="tech-description">
              Lightweight state management
            </span>
          </div>
          <div className="tech-item">
            <span className="tech-name">React 18</span>
            <span className="tech-description">Modern UI framework</span>
          </div>
          <div className="tech-item">
            <span className="tech-name">TypeScript</span>
            <span className="tech-description">Type-safe development</span>
          </div>
        </div>
      </div>
    </div>
  );
};
