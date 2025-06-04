import React, { useEffect } from "react";
import { useDataStore } from "../../stores/dataStore";
interface DimensionsPageProps {
  viewport?: { width: number; height: number };
  params?: Record<string, any>;
  data?: any;
}
export const DimensionsPage: React.FC<DimensionsPageProps> = ({
  params,
  data,
}) => {
  const { dimensions, getActiveDimensions, hasData } = useDataStore();
  const activeDimensions = getActiveDimensions();

  useEffect(() => {
    console.log("📈 [MeasuresPage] Rendered with router params:", params);
    console.log("📈 [MeasuresPage] Rendered with route data:", data);
  }, [params, data]);

  useEffect(() => {
    console.log(
      "📋 [DimensionsPage] Page rendered with dimensions:",
      dimensions
    );
    console.log("📊 [DimensionsPage] Detailed dimension analysis:", {
      totalDimensions: dimensions.length,
      activeDimensions: activeDimensions.length,
      dimensions: dimensions.map((d) => ({
        name: d.displayName,
        type: d.dataType,
        totalValues: d.values.length,
        uniqueValues: d.uniqueValues,
        sampleValues: d.sampleValues,
      })),
    });
  }, [dimensions, activeDimensions]);

  if (!hasData || dimensions.length === 0) {
    return (
      <div className="page dimensions-page">
        <div className="page-header">
          <h1>📋 Dimensions Analysis</h1>
          <p>
            Detailed view of all categorical dimensions and their distributions
          </p>
        </div>

        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No Dimensions Available</h3>
          <p>
            Add categorical fields to the <strong>Dimensions</strong> section to
            see detailed analysis
          </p>
          <div className="help-text">
            <h4>What are Dimensions?</h4>
            <ul>
              <li>Categorical fields used for grouping and filtering</li>
              <li>Examples: Product Names, Categories, Regions, Dates</li>
              <li>Usually displayed as text, dates, or discrete values</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page dimensions-page">
      <div className="page-header">
        <h1>📋 Dimensions Analysis</h1>
        <p>
          Detailed view of {dimensions.length} categorical dimension
          {dimensions.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="dimensions-grid">
        {dimensions.map((dimension, index) => {
          // Calculate value distribution with proper typing
          const valueFrequency = dimension.values.reduce(
            (acc: Record<string, number>, value) => {
              const key = String(value);
              acc[key] = (acc[key] || 0) + 1;
              return acc;
            },
            {}
          );

          // Fix Object.entries with proper typing
          const topValues = Object.entries(valueFrequency)
            .sort(([, a], [, b]) => (b as number) - (a as number))
            .slice(0, 10);

          const uniquenessRatio =
            (dimension.uniqueValues / dimension.values.length) * 100;

          return (
            <div key={dimension.id} className="dimension-card">
              <div className="dimension-header">
                <div className="dimension-title">
                  <h3>{dimension.displayName}</h3>
                  <span className={`dimension-type ${dimension.dataType}`}>
                    {dimension.dataType}
                  </span>
                </div>
                <div className="dimension-meta">
                  <span className="dimension-query">
                    Query: {dimension.queryName}
                  </span>
                </div>
              </div>

              <div className="dimension-content">
                <div className="overview-section">
                  <h4>📊 Overview</h4>
                  <div className="overview-stats">
                    <div className="overview-stat">
                      <span className="stat-label">Total Values</span>
                      <span className="stat-value">
                        {dimension.values.length.toLocaleString()}
                      </span>
                    </div>
                    <div className="overview-stat">
                      <span className="stat-label">Unique Values</span>
                      <span className="stat-value">
                        {dimension.uniqueValues.toLocaleString()}
                      </span>
                    </div>
                    <div className="overview-stat">
                      <span className="stat-label">Uniqueness</span>
                      <span className="stat-value">
                        {uniquenessRatio.toFixed(1)}%
                      </span>
                    </div>
                    <div className="overview-stat">
                      <span className="stat-label">Data Type</span>
                      <span className="stat-value">{dimension.dataType}</span>
                    </div>
                  </div>
                </div>

                <div className="distribution-section">
                  <h4>📈 Value Distribution (Top 10)</h4>
                  <div className="distribution-chart">
                    {topValues.map(([value, count], i: number) => {
                      const percentage =
                        ((count as number) / dimension.values.length) * 100;
                      return (
                        <div key={i} className="distribution-bar">
                          <div className="bar-info">
                            <span className="bar-label">{value}</span>
                            <span className="bar-count">
                              {count} ({percentage.toFixed(1)}%)
                            </span>
                          </div>
                          <div className="bar-visual">
                            <div
                              className="bar-fill"
                              style={{ width: `${Math.max(percentage, 2)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Rest of component continues... */}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
