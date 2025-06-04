import React from "react";
import { useRouterStore } from "../../stores/routerStore";
import { useDataStore } from "../../stores/dataStore";

export const Navigation: React.FC = () => {
  const {
    currentRoute,
    routes,
    navigateTo,
    goBack,
    canGoBack,
    getNavigationHistory,
  } = useRouterStore();

  const { getDataSummary } = useDataStore();
  const summary = getDataSummary();

  const handleNavigation = (routeId: string) => {
    console.log(`🧭 [Navigation] User clicked: ${routeId}`);
    navigateTo(routeId);
  };

  const handleGoBack = () => {
    console.log("🧭 [Navigation] User clicked back");
    goBack();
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
        {routes.map((route) => {
          const isActive = currentRoute === route.id;
          const isDisabled = route.requiresData && !summary.totalFields;

          // Get badge count for data-driven routes
          let badge: number | null = null;
          if (route.id === "measures") {
            badge = summary.totalMeasures;
          } else if (route.id === "dimensions") {
            badge = summary.totalDimensions;
          }

          return (
            <button
              key={route.id}
              className={`nav-item ${isActive ? "active" : ""} ${
                isDisabled ? "disabled" : ""
              }`}
              onClick={() => !isDisabled && handleNavigation(route.id)}
              disabled={isDisabled}
              title={route.description}
            >
              <div className="nav-item-content">
                <div className="nav-item-header">
                  <span className="nav-icon">{route.icon}</span>
                  <span className="nav-label">{route.name}</span>
                  {badge !== null && badge > 0 && (
                    <span className="nav-badge">{badge}</span>
                  )}
                </div>
                <span className="nav-description">{route.description}</span>
                {isDisabled && (
                  <span className="nav-status">Requires data</span>
                )}
              </div>
            </button>
          );
        })}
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

        <NavigationHistory />
      </div>
    </nav>
  );
};

// Mini component to show navigation history
const NavigationHistory: React.FC = () => {
  const { getNavigationHistory } = useRouterStore();
  const history = getNavigationHistory();

  if (history.length <= 1) return null;

  return (
    <div className="navigation-history">
      <details className="history-details">
        <summary className="history-summary">
          📝 Navigation History ({history.length})
        </summary>
        <div className="history-list">
          {history.slice(-5).map((entry, index) => (
            <div key={index} className="history-item">
              <span className="history-route">{entry.route}</span>
              <span className="history-time">
                {entry.timestamp.toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
};
