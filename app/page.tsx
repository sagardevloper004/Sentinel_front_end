"use client";

import { useEffect, useState } from "react";
import ClientTable from "./components/ClientTable";
import Header from "./components/Header";
import CSVUploader from "./components/CSVUploader";
import KPICards from "./components/KPICards";
import { fetchClients } from "./api/api";
import { validateRow } from "./lib/validator";

export default function Home() {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRisk, setFilterRisk] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const loadClients = async (
    risk?: string,
    sort?: string,
    order?: string
  ) => {
    try {
      setLoading(true);
      const data = await fetchClients(
        risk || undefined,
        sort || undefined,
        order || undefined
      );

      // Validate each row — compare stored risk vs recalculated risk
      const validated = data.map((d: any) => validateRow(d));

      setClients(validated);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const handleFilterChange = (risk: string) => {
    setFilterRisk(risk);
    loadClients(risk, sortBy, sortOrder);
  };

  const handleSortChange = (field: string) => {
    let newOrder: "asc" | "desc" = "asc";

    if (sortBy === field) {
      // Same column clicked — toggle order
      newOrder = sortOrder === "asc" ? "desc" : "asc";
    }

    setSortBy(field);
    setSortOrder(newOrder);
    loadClients(filterRisk, field, newOrder);
  };

  const totalClients = clients.length;
  const mismatches = clients.filter((c) => c.errors.length > 0).length;
  const missingDocs = clients.filter((c) => !c.documentation_complete).length;

  return (
    <div className="page-container">
      <Header />

      {/* KPI Summary */}
      {!loading && <KPICards data={clients} />}

      {/* Data Quality Summary */}
      {!loading && (mismatches > 0 || missingDocs > 0) && (
        <div className="card mt-4 border-l-4 border-l-[#E09F3E]">
          <h3 className="text-sm font-semibold text-[#92400E] mb-2">
            ⚠ Data Quality Alerts
          </h3>
          <div className="flex gap-6 text-sm text-[#6B7280]">
            {mismatches > 0 && (
              <span>
                <strong className="text-[#9B2226]">{mismatches}</strong> risk
                classification mismatches
              </span>
            )}
            {missingDocs > 0 && (
              <span>
                <strong className="text-[#E09F3E]">{missingDocs}</strong>{" "}
                incomplete documentation
              </span>
            )}
          </div>
        </div>
      )}

      {/* CSV Upload */}
      <CSVUploader onUploadSuccess={() => loadClients(filterRisk, sortBy, sortOrder)} />

      <h2 className="mt-8 mb-4">
        Client Records
        {!loading && (
          <span className="text-sm font-normal text-[#6B7280] ml-2">
            ({totalClients} {filterRisk ? `${filterRisk} risk` : "total"})
          </span>
        )}
      </h2>

      {loading ? (
        <div className="card text-center py-12 text-[#6B7280]">
          <div className="animate-spin inline-block w-8 h-8 border-4 border-[#3D5A80] border-t-transparent rounded-full mb-3"></div>
          <p>Loading client records...</p>
        </div>
      ) : (
        <ClientTable
          data={clients}
          filterRisk={filterRisk}
          onFilterChange={handleFilterChange}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
        />
      )}
    </div>
  );
}