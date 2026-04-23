"use client";
import { useEffect, useState } from "react";
import OnboardingForm from "../components/OnboardingForm";
import ClientTable from "../components/ClientTable";
import { fetchClients } from "../api/api";
import { validateRow } from "../lib/validator";

export default function Page() {
  const [isOnline, setIsOnline] = useState(true);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await fetchClients();
      const validated = data.map((d: any) => validateRow(d));
      setClients(validated);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const updateStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);
    loadClients();
    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  return (
    <div className="page-container">
      {/* Online/Offline indicator */}
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm mb-4 ${
          isOnline
            ? "bg-[#D1FAE5] text-[#2D6A4F]"
            : "bg-[#FEE2E2] text-[#9B2226]"
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full ${
            isOnline ? "bg-[#2D6A4F]" : "bg-[#9B2226] animate-pulse"
          }`}
        ></span>
        {isOnline ? "Online" : "Offline — assessments will save locally"}
      </div>

      <OnboardingForm onSuccess={loadClients} />

      {clients.length > 0 && (
        <>
          <h2 className="mt-10 mb-4">Recent Assessments</h2>
          <ClientTable data={clients} />
        </>
      )}
    </div>
  );
}
