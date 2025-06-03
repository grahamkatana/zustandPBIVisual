import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AppLayout } from "./components/Layout/AppLayout";
import { usePowerBIData } from "./hooks/usePowerBIData";
import { PowerBIVisualProps } from "./types/powerbi";
import { HomePage } from "./components/pages/HomePage";
import { MeasuresPage } from "./components/pages/MeasuresPage";
import { DimensionsPage } from "./components/pages/DimensionsPage";

export const App: React.FC<PowerBIVisualProps> = ({ data, viewport }) => {
  // Initialize Power BI data processing
  usePowerBIData(data ?? null);

  console.log("🚀 [App] Application rendered with viewport:", viewport);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<AppLayout viewport={viewport} />}>
          <Route index element={<HomePage />} />
          <Route path="measures" element={<MeasuresPage />} />
          <Route path="dimensions" element={<DimensionsPage />} />
        </Route>
      </Routes>
    </Router>
  );
};
