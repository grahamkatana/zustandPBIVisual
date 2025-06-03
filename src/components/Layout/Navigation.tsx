import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useNavigationStore } from "../../stores/navigationStore";
import { useDataStore } from "../../stores/dataStore";

export const Navigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { navigateToPage, goBack, canGoBack } = useNavigationStore();
  const { getDataSummary } = useDataStore();

  const summary = getDataSummary();

  const navItems = [
    {
      path: "/",
      label: "App Info",
      icon: "🏠",
      page: 0,
      description: "About this application",
    },
    {
      path: "/measures",
      label: "Measures",
      icon: "📈",
      page: 1,
      description: `${summary.totalMeasures} measures`,
      badge: summary.totalMeasures,
    },
    {
      path: "/dimensions",
      label: "Dimensions",
      icon: "📋",
      page: 2,
      description: `${summary.totalDimensions} dimensions`,
      badge: summary.totalDimensions,
    },
  ];

  const handleNavigation = (path: string, page: number) => {
    console.log(`🧭 [Navigation] Navigating to ${path} (page ${page})`);
    navigate(path);
    navigateToPage(page);
  };

  const handleGoBack = () => {
    goBack();
    navigate(-1);
  };

  return (
    <nav className="navigation">
      <div className="nav-header">
        <h2 className="app-title">
          <span className="app-icon">🚀</span>
          Zustand Power BI Visual
        </h2>

        {canGoBack() && (
          <button className="back-button" onClick={handleGoBack}>
            ⬅️ Back
          </button>
        )}
      </div>

      <div className="nav-items">
        {navItems.map((item) => (
          <button
            key={item.path}
            className={`nav-item ${
              location.pathname === item.path ? "active" : ""
            }`}
            onClick={() => handleNavigation(item.path, item.page)}
          >
            <div className="nav-item-content">
              <div className="nav-item-header">
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </div>
              <span className="nav-description">{item.description}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="nav-footer">
        <div className="data-summary">
          <span className="summary-item">
            📊 {summary.totalFields} total fields
          </span>
          <span className="summary-item">
            📦 {summary.dataPoints.toLocaleString()} data points
          </span>
        </div>
      </div>
    </nav>
  );
};
