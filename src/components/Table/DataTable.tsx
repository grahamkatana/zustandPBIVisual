import React, { useMemo, useState } from "react";
import { useDataStore } from "../../stores/dataStore";
import { TableDataMapper } from "../../utils/tableDataMapper";
import { TableStructure, GroupedTableData } from "../../types/tableTypes";

interface DataTableProps {
  groupBy?: string[];
  showGrouping?: boolean;
  enableSorting?: boolean;
  enableFiltering?: boolean;
  onApiPayload?: (payload: any) => void;
}

export const DataTable: React.FC<DataTableProps> = ({
  groupBy = [],
  showGrouping = false,
  enableSorting = true,
  enableFiltering = true,
  onApiPayload,
}) => {
  const { dimensions, measures, hasData } = useDataStore();
  const [sortConfig, setSortConfig] = useState<
    Array<{ column: string; direction: "asc" | "desc" }>
  >([]);
  const [filters, setFilters] = useState<Record<string, string>>({});

  // Transform Power BI data to table structure
  const tableStructure = useMemo((): TableStructure | null => {
    if (!hasData) return null;

    console.log("🔄 [DataTable] Transforming data...");
    let structure = TableDataMapper.transformToTableStructure(
      dimensions,
      measures
    );

    // Apply filters
    if (Object.keys(filters).length > 0) {
      structure = TableDataMapper.filterTableData(structure, filters);
    }

    // Apply sorting
    if (sortConfig.length > 0) {
      structure = TableDataMapper.sortTableData(structure, sortConfig);
    }

    return structure;
  }, [dimensions, measures, hasData, filters, sortConfig]);

  // Group data if requested
  const groupedData = useMemo((): GroupedTableData | null => {
    if (!tableStructure || !showGrouping || groupBy.length === 0) return null;

    console.log("📊 [DataTable] Grouping data by:", groupBy);
    return TableDataMapper.groupTableData(tableStructure, groupBy);
  }, [tableStructure, showGrouping, groupBy]);

  // Generate API payload
  const apiPayload = useMemo(() => {
    if (!tableStructure) return null;

    const payload = TableDataMapper.createApiPayload(tableStructure, {
      groupBy: showGrouping ? groupBy : undefined,
      filters: Object.keys(filters).length > 0 ? filters : undefined,
      sorting: sortConfig.length > 0 ? sortConfig : undefined,
    });

    // Call API callback if provided
    if (onApiPayload) {
      onApiPayload(payload);
    }

    return payload;
  }, [
    tableStructure,
    groupBy,
    showGrouping,
    filters,
    sortConfig,
    onApiPayload,
  ]);

  const handleSort = (columnId: string) => {
    if (!enableSorting) return;

    setSortConfig((prev) => {
      const existing = prev.find((s) => s.column === columnId);
      if (existing) {
        // Toggle direction or remove
        if (existing.direction === "asc") {
          return prev.map((s) =>
            s.column === columnId ? { ...s, direction: "desc" as const } : s
          );
        } else {
          return prev.filter((s) => s.column !== columnId);
        }
      } else {
        // Add new sort
        return [...prev, { column: columnId, direction: "asc" as const }];
      }
    });
  };

  const handleFilter = (columnId: string, value: string) => {
    if (!enableFiltering) return;

    setFilters((prev) => {
      if (value.trim() === "") {
        const { [columnId]: removed, ...rest } = prev;
        return rest;
      } else {
        return { ...prev, [columnId]: value };
      }
    });
  };

  if (!hasData || !tableStructure) {
    return (
      <div className="data-table-empty">
        <div className="empty-content">
          <div className="empty-icon">📊</div>
          <h3>No Data Available</h3>
          <p>Add dimensions and measures to generate the table structure.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="data-table-container">
      {/* Table Controls */}
      <div className="table-controls">
        <div className="controls-left">
          <span className="table-info">
            📊 {tableStructure.metadata.totalRows.toLocaleString()} rows •{" "}
            {tableStructure.metadata.dimensionCount} dimensions •{" "}
            {tableStructure.metadata.measureCount} measures
          </span>
        </div>

        <div className="controls-right">
          {apiPayload && (
            <button
              className="export-btn"
              onClick={() => {
                const blob = new Blob([JSON.stringify(apiPayload, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "table-data.json";
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              📥 Export JSON
            </button>
          )}
        </div>
      </div>

      {/* Grouped Data View */}
      {showGrouping && groupedData ? (
        <div className="grouped-table">
          <h4>📊 Grouped by: {groupBy.join(", ")}</h4>
          {groupedData.groups.map((group, groupIndex) => (
            <div key={groupIndex} className="table-group">
              <div className="group-header">
                <h5>{group.groupKey}</h5>
                <span className="group-count">({group.rowCount} rows)</span>
              </div>

              <div className="group-summary">
                {Object.entries(group.aggregatedMeasures).map(
                  ([measureId, value]) => {
                    const column = tableStructure.columns.find(
                      (col) => col.id === measureId
                    );
                    return (
                      <span key={measureId} className="summary-item">
                        {column?.displayName}: {formatValue(value, column)}
                      </span>
                    );
                  }
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Regular Table View
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                {tableStructure.columns.map((column) => (
                  <th key={column.id} className={`column-${column.fieldType}`}>
                    <div className="column-header">
                      <span
                        className={`column-title ${
                          enableSorting ? "sortable" : ""
                        }`}
                        onClick={() => handleSort(column.id)}
                      >
                        {column.displayName}
                        {getSortIcon(column.id, sortConfig)}
                      </span>

                      {enableFiltering && (
                        <input
                          type="text"
                          className="column-filter"
                          placeholder="Filter..."
                          value={filters[column.id] || ""}
                          onChange={(e) =>
                            handleFilter(column.id, e.target.value)
                          }
                        />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {tableStructure.rows.map((row) => (
                <tr key={row.id}>
                  {tableStructure.columns.map((column) => (
                    <td key={column.id} className={`cell-${column.fieldType}`}>
                      {column.fieldType === "dimension"
                        ? formatDimensionValue(
                            row.dimensions[column.id],
                            column
                          )
                        : formatValue(row.measures[column.id], column)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// Helper functions
const formatValue = (value: number, column: any): string => {
  if (value == null) return "";

  switch (column?.formatType) {
    case "currency":
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    case "percentage":
      return `${(value * 100).toFixed(1)}%`;
    case "integer":
      return Math.round(value).toLocaleString();
    default:
      return value.toLocaleString();
  }
};

const formatDimensionValue = (value: any, column: any): string => {
  if (value == null) return "";

  switch (column.dataType) {
    case "date":
      return new Date(value).toLocaleDateString();
    case "boolean":
      return value ? "Yes" : "No";
    default:
      return String(value);
  }
};

const getSortIcon = (
  columnId: string,
  sortConfig: Array<{ column: string; direction: "asc" | "desc" }>
): string => {
  const sort = sortConfig.find((s) => s.column === columnId);
  if (!sort) return "";
  return sort.direction === "asc" ? " ↑" : " ↓";
};
