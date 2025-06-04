import React from "react";
import { AppLayout } from "./components/Layout/AppLayout";
import { usePowerBIData } from "./hooks/usePowerBIData";
import { PowerBIVisualProps } from "./types/powerbi";

export const App: React.FC<PowerBIVisualProps> = ({ data, viewport }) => {
  // Initialize Power BI data processing
  usePowerBIData(data ?? null);

  console.log("🚀 [App] Application rendered with custom router");

  return <AppLayout viewport={viewport} />;
};
