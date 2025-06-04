import React, { useEffect } from "react";
import { useRouterStore } from "../../stores/routerStore";
import { useDataStore } from "../../stores/dataStore";

// Import your page components
import { HomePage } from "../pages/HomePage";
import { MeasuresPage } from "../pages/MeasuresPage";
import { DimensionsPage } from "../pages/DimensionsPage";
import { TableAnalysisPage } from "../pages/TableAnalysisPage";

interface CustomRouterProps {
  viewport: { width: number; height: number };
}

export const CustomRouter: React.FC<CustomRouterProps> = ({ viewport }) => {
  const { currentRoute, getCurrentRoute, routeParams, routeData } =
    useRouterStore();
  const { hasData } = useDataStore();

  const route = getCurrentRoute();

  useEffect(() => {
    console.log("🧭 [CustomRouter] Route changed to:", currentRoute);
  }, [currentRoute]);

  // Route component mapping
  const getRouteComponent = () => {
    const currentParams = routeParams[currentRoute] || {};
    const currentData = routeData[currentRoute] || {};

    switch (currentRoute) {
      case "home":
        return <HomePage viewport={viewport} />;

      case "measures":
        // Check if data is required and available
        if (route?.requiresData && !hasData) {
          return <DataRequiredMessage routeName="Measures" />;
        }
        return (
          <MeasuresPage
            viewport={viewport}
            params={currentParams}
            data={currentData}
          />
        );

      case "dimensions":
        // Check if data is required and available
        if (route?.requiresData && !hasData) {
          return <DataRequiredMessage routeName="Dimensions" />;
        }
        return (
          <DimensionsPage
            viewport={viewport}
            params={currentParams}
            data={currentData}
          />
        );
      case "analytics":
        if (route?.requiresData && !hasData) {
          return <DataRequiredMessage routeName="Analytics" />;
        }
        return (
          <TableAnalysisPage
            viewport={viewport}
            params={currentParams}
            data={currentData}
          />
        );

      default:
        return <NotFoundPage currentRoute={currentRoute} />;
    }
  };

  if (!route) {
    return <NotFoundPage currentRoute={currentRoute} />;
  }

  return (
    <div
      className="custom-router"
      style={{ width: viewport.width, height: viewport.height }}
    >
      {getRouteComponent()}
    </div>
  );
};

// Helper components
const DataRequiredMessage: React.FC<{ routeName: string }> = ({
  routeName,
}) => {
  const { navigateTo } = useRouterStore();

  return (
    <div className="data-required-message">
      <div className="message-content">
        <div className="message-icon">📊</div>
        <h3>Data Required</h3>
        <p>
          The {routeName} page requires data to be loaded. Please add fields to
          your visual and try again.
        </p>
        <button className="back-to-home-btn" onClick={() => navigateTo("home")}>
          ← Back to Home
        </button>
      </div>
    </div>
  );
};

const NotFoundPage: React.FC<{ currentRoute: string }> = ({ currentRoute }) => {
  const { navigateTo } = useRouterStore();

  return (
    <div className="not-found-page">
      <div className="not-found-content">
        <div className="not-found-icon">🔍</div>
        <h3>Page Not Found</h3>
        <p>The route "{currentRoute}" does not exist.</p>
        <button className="back-to-home-btn" onClick={() => navigateTo("home")}>
          🏠 Go to Home
        </button>
      </div>
    </div>
  );
};
