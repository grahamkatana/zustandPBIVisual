import React, { useState } from "react";
import { DataTable } from "../Table/DataTable";
import { useDataStore } from "../../stores/dataStore";

interface TableAnalysisPageProps {
  viewport?: { width: number; height: number };
  params?: Record<string, any>;
  data?: any;
}

export const TableAnalysisPage: React.FC<TableAnalysisPageProps> = ({
  viewport,
  params,
  data,
}) => {
  const { dimensions, measures, hasData, getDataSummary } = useDataStore();
  const [groupBy, setGroupBy] = useState<string[]>([]);
  const [showGrouping, setShowGrouping] = useState(false);
  const [apiPayload, setApiPayload] = useState<any>(null);

  const summary = getDataSummary();

  const handleGroupByChange = (dimensionId: string, checked: boolean) => {
    setGroupBy((prev) =>
      checked ? [...prev, dimensionId] : prev.filter((id) => id !== dimensionId)
    );
  };

  const sendToApi = async (payload: any) => {
    try {
      // Example API call
      console.log("🚀 [TableAnalysisPage] Sending to API:", payload);

      // Replace with your actual API endpoint
      // const response = await fetch('/api/table-data', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(payload)
      // });

      // For demo purposes, just log it
      const jsonData = JSON.stringify(payload, null, 2);
      console.log("📋 [TableAnalysisPage] API Payload:", jsonData);

      // Create download link
      const blob = new Blob([jsonData], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `table-analysis-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      alert("📤 API payload downloaded! Check your downloads folder.");
    } catch (error) {
      console.error("❌ [TableAnalysisPage] API Error:", error);
    }
  };

  if (!hasData) {
    return (
      <div className="page table-analysis-page">
        <div className="page-header">
          <h1>📊 Table Analysis</h1>
          <p>
            Transform your Power BI data into structured table format with
            functional programming
          </p>
        </div>

        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No Data Available</h3>
          <p>Add dimensions and measures to start table analysis.</p>
          <div className="help-text">
            <h4>What you'll get:</h4>
            <ul>
              <li>
                🔄 <strong>Structured JSON</strong> - Clean data format perfect
                for APIs
              </li>
              <li>
                📊 <strong>Grouping & Aggregation</strong> - Group by
                dimensions, aggregate measures
              </li>
              <li>
                🔍 <strong>Filtering & Sorting</strong> - Interactive data
                exploration
              </li>
              <li>
                🚀 <strong>API Export</strong> - Ready-to-send JSON payloads
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page table-analysis-page">
      <div className="page-header">
        <h1>📊 Table Analysis</h1>
        <p>
          Interactive table with {summary.totalDimensions} dimensions and{" "}
          {summary.totalMeasures} measures •{" "}
          {summary.dataPoints.toLocaleString()} data points
        </p>
      </div>

      {/* Configuration Panel */}
      <div className="table-config-panel">
        <div className="config-section">
          <h4>📋 Group By Dimensions</h4>
          <div className="checkbox-group">
            {dimensions.map((dimension) => (
              <label key={dimension.id} className="checkbox-item">
                <input
                  type="checkbox"
                  checked={groupBy.includes(dimension.id)}
                  onChange={(e) =>
                    handleGroupByChange(dimension.id, e.target.checked)
                  }
                />
                <span>{dimension.displayName}</span>
                <span className="field-type">({dimension.dataType})</span>
              </label>
            ))}
            {dimensions.length === 0 && (
              <p className="no-items">No dimensions available</p>
            )}
          </div>
        </div>

        <div className="config-section">
          <h4>⚙️ Table Options</h4>
          <label className="checkbox-item">
            <input
              type="checkbox"
              checked={showGrouping}
              onChange={(e) => setShowGrouping(e.target.checked)}
              disabled={groupBy.length === 0}
            />
            <span>Show Grouped View</span>
            {groupBy.length === 0 && (
              <span className="hint">(Select dimensions first)</span>
            )}
          </label>
        </div>

        <div className="config-section">
          <h4>🚀 API Integration</h4>
          <div className="api-controls">
            <button
              className="api-btn"
              onClick={() => apiPayload && sendToApi(apiPayload)}
              disabled={!apiPayload}
            >
              📤 Download JSON
            </button>
            <div className="api-info">
              {apiPayload ? (
                <span className="success">✅ Payload ready</span>
              ) : (
                <span className="waiting">⏳ Configure table first</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        groupBy={groupBy}
        showGrouping={showGrouping}
        enableSorting={true}
        enableFiltering={true}
        onApiPayload={setApiPayload}
      />

      {/* API Payload Preview */}
      {apiPayload && (
        <div className="api-preview">
          <h4>📋 API Payload Preview</h4>
          <div className="payload-summary">
            <span className="summary-badge">
              📊 {apiPayload.structure?.metadata?.totalRows || 0} rows
            </span>
            <span className="summary-badge">
              📋 {apiPayload.structure?.metadata?.dimensionCount || 0}{" "}
              dimensions
            </span>
            <span className="summary-badge">
              📈 {apiPayload.structure?.metadata?.measureCount || 0} measures
            </span>
            {apiPayload.grouped && (
              <span className="summary-badge">
                🔄 {apiPayload.grouped.groups.length} groups
              </span>
            )}
            {apiPayload.filters && (
              <span className="summary-badge">
                🔍 {Object.keys(apiPayload.filters).length} filters
              </span>
            )}
            {apiPayload.sorting && (
              <span className="summary-badge">
                ↕️ {apiPayload.sorting.length} sorts
              </span>
            )}
          </div>

          <details className="json-details">
            <summary>View Full JSON Structure</summary>
            <pre className="json-preview">
              {JSON.stringify(apiPayload, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
};
