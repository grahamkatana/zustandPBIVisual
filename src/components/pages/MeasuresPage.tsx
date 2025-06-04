import React, { useEffect } from "react";
import { useDataStore } from "../../stores/dataStore";
interface MeasuresPageProps {
  viewport?: { width: number; height: number };
  params?: Record<string, any>;
  data?: any;
}
export const MeasuresPage: React.FC<MeasuresPageProps> = ({ params, data }) => {
  const { measures, getActiveMeasures, hasData } = useDataStore();
  const activeMeasures = getActiveMeasures();

  useEffect(() => {
    console.log("📈 [MeasuresPage] Page rendered with measures:", measures);
    console.log("📊 [MeasuresPage] Detailed measure analysis:", {
      totalMeasures: measures.length,
      activeMeasures: activeMeasures.length,
      measures: measures.map((m) => ({
        name: m.displayName,
        type: m.dataType,
        values: m.values.length,
        statistics: m.statistics,
        format: m.format,
      })),
    });
  }, [measures, activeMeasures]);
  useEffect(() => {
    console.log("📈 [MeasuresPage] Rendered with router params:", params);
    console.log("📈 [MeasuresPage] Rendered with route data:", data);
  }, [params, data]);

  if (!hasData || measures.length === 0) {
    return (
      <div className="page measures-page">
        <div className="page-header">
          <h1>📈 Measures Analysis</h1>
          <p>Detailed view of all numeric measures and their statistics</p>
        </div>

        <div className="empty-state">
          <div className="empty-icon">📈</div>
          <h3>No Measures Available</h3>
          <p>
            Add numeric fields to the <strong>Measures</strong> section to see
            detailed analysis
          </p>
          <div className="help-text">
            <h4>What are Measures?</h4>
            <ul>
              <li>
                Numeric fields that can be aggregated (sum, average, etc.)
              </li>
              <li>Examples: Sales Amount, Quantity, Revenue, Count</li>
              <li>Usually displayed as numbers with statistical analysis</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page measures-page">
      <div className="page-header">
        <h1>📈 Measures Analysis</h1>
        <p>
          Detailed view of {measures.length} numeric measure
          {measures.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="measures-grid">
        {measures.map((measure, index) => (
          <div key={measure.id} className="measure-card">
            <div className="measure-header">
              <div className="measure-title">
                <h3>{measure.displayName}</h3>
                <span className={`measure-type ${measure.dataType}`}>
                  {measure.dataType}
                </span>
              </div>
              <div className="measure-meta">
                <span className="measure-query">
                  Query: {measure.queryName}
                </span>
                {measure.format && (
                  <span className="measure-format">
                    Format: {measure.format}
                  </span>
                )}
              </div>
            </div>

            <div className="measure-content">
              <div className="statistics-section">
                <h4>📊 Statistics</h4>
                <div className="stats-grid">
                  <div className="stat-item">
                    <span className="stat-label">Count</span>
                    <span className="stat-value">
                      {measure.statistics.count.toLocaleString()}
                    </span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Sum</span>
                    <span className="stat-value">
                      {measure.statistics.sum.toLocaleString()}
                    </span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Average</span>
                    <span className="stat-value">
                      {measure.statistics.average.toFixed(2)}
                    </span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Min</span>
                    <span className="stat-value">
                      {measure.statistics.min.toLocaleString()}
                    </span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Max</span>
                    <span className="stat-value">
                      {measure.statistics.max.toLocaleString()}
                    </span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Range</span>
                    <span className="stat-value">
                      {(
                        measure.statistics.max - measure.statistics.min
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="sample-values-section">
                <h4>🔍 Sample Values</h4>
                <div className="sample-values">
                  {measure.values.slice(0, 15).map((value, i) => (
                    <span key={i} className="sample-value">
                      {value.toLocaleString()}
                    </span>
                  ))}
                  {measure.values.length > 15 && (
                    <span className="more-values">
                      +{measure.values.length - 15} more values...
                    </span>
                  )}
                </div>
              </div>

              <div className="measure-details">
                <h4>ℹ️ Details</h4>
                <div className="detail-list">
                  <div className="detail-item">
                    <span className="detail-label">Data Type:</span>
                    <span className="detail-value">{measure.dataType}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Aggregation:</span>
                    <span className="detail-value">
                      {measure.aggregation || "None specified"}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Added:</span>
                    <span className="detail-value">
                      {measure.addedAt.toLocaleString()}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Status:</span>
                    <span
                      className={`detail-value ${
                        measure.isActive ? "active" : "inactive"
                      }`}
                    >
                      {measure.isActive ? "✅ Active" : "❌ Inactive"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
