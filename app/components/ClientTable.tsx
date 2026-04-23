"use client";

import RiskBadge from "./RiskBadge";
import { useState } from "react";
import AuditLogViewer from "./AuditLogViewer";

interface ClientTableProps {
  data: any[];
  filterRisk: string;
  onFilterChange: (risk: string) => void;
  sortBy: string;
  sortOrder: "asc" | "desc";
  onSortChange: (field: string) => void;
}

const COLUMNS = [
  { key: "client_name", label: "Client" },
  { key: "branch", label: "Branch" },
  { key: "country_of_tax_residence", label: "Country" },
  { key: "annual_income", label: "Income" },
  { key: "risk", label: "Stored Risk" },
  { key: "", label: "Calculated", sortable: false },
  { key: "", label: "Status", sortable: false },
];

export default function ClientTable({
  data,
  filterRisk,
  onFilterChange,
  sortBy,
  sortOrder,
  onSortChange,
}: ClientTableProps) {
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  const renderSortIcon = (field: string) => {
    if (sortBy !== field) return <span className="text-gray-300 ml-1">⇅</span>;
    return (
      <span className="ml-1 text-white">
        {sortOrder === "asc" ? "↑" : "↓"}
      </span>
    );
  };

  return (
    <div>
      {/* Filter buttons */}
      <div className="flex gap-3 mb-4 items-center">
        <span className="text-sm text-[#6B7280]">Filter:</span>
        {["", "HIGH", "MEDIUM", "LOW"].map((r) => (
          <button
            key={r}
            onClick={() => onFilterChange(r)}
            className={`px-3 py-2 text-sm rounded-lg border transition ${
              filterRisk === r
                ? "bg-[#1B2A4A] text-white border-[#1B2A4A]"
                : "border-gray-300 text-[#6B7280] hover:border-[#3D5A80]"
            }`}
          >
            {r || "All"}
          </button>
        ))}
      </div>

      <div className="card overflow-x-auto p-0">
        <table>
          <thead className="bg-[#F8F9FA]">
            <tr>
              <th>Doc No.</th>
              {COLUMNS.map((col) => (
                <th
                  key={col.label}
                  onClick={
                    col.sortable !== false && col.key
                      ? () => onSortChange(col.key)
                      : undefined
                  }
                  className={
                    col.sortable !== false && col.key
                      ? "cursor-pointer select-none hover:bg-[#E5E7EB] transition-colors"
                      : ""
                  }
                >
                  <span className="inline-flex items-center">
                    {col.label}
                    {col.sortable !== false && col.key && renderSortIcon(col.key)}
                  </span>
                </th>
              ))}
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => {
              const hasMismatch = row.errors && row.errors.length > 0;
              return (
                <tr
                  key={idx}
                  className={hasMismatch ? "bg-red-50 hover:bg-red-100" : ""}
                >
                  <td className="text-sm font-semibold text-[#6B7280]">
                    {idx + 1}
                  </td>
                  <td>
                    <div className="font-medium text-[#1F2937]">
                      {row.client_name}
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      {row.client_id}
                    </div>
                  </td>
                  <td className="text-sm">{row.branch || "—"}</td>
                  <td className="text-sm">
                    {row.country_of_tax_residence || "—"}
                  </td>
                  <td className="text-sm">
                    {row.annual_income
                      ? `£${Number(row.annual_income).toLocaleString()}`
                      : "—"}
                  </td>
                  <td>
                    <RiskBadge risk={row.risk_classification || row.risk} />
                  </td>
                  <td>
                    <RiskBadge risk={row.calculatedRisk} />
                  </td>
                  <td className="text-sm">
                    {hasMismatch ? (
                      <ul>
                        {row.errors.map((err: string, i: number) => (
                          <li key={i} className="text-[#9B2226]">
                            • {err}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-[#2D6A4F]">✔ Valid</span>
                    )}
                  </td>
                  <td>
                    <button
                      onClick={() =>
                        setSelectedClientId(
                          selectedClientId === row.client_id
                            ? null
                            : row.client_id
                        )
                      }
                      className="text-sm text-[#3D5A80] hover:text-[#1B2A4A] underline"
                    >
                      {selectedClientId === row.client_id ? "Hide" : "Audit"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {data.length === 0 && (
          <div className="text-center py-12 text-[#6B7280]">
            No records found
          </div>
        )}
      </div>

      {selectedClientId && <AuditLogViewer clientId={selectedClientId} />}
    </div>
  );
}
