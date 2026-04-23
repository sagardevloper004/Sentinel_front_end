"use client";
import { useEffect, useState } from "react";

export default function AuditLogViewer({ clientId }: { clientId: string }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    if (!clientId) return;

    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:8000/api/audit/${clientId}`
      );
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error("Failed to load audit logs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [clientId]);

  if (!clientId) return null;

  return (
    <div className="mt-6 card border-l-4 border-l-[#3D5A80]">
      <h3 className="font-semibold text-[#1B2A4A] mb-4">
        Audit Trail — {clientId}
      </h3>

      {loading && (
        <p className="text-[#6B7280] text-sm">Loading audit records...</p>
      )}

      {!loading && logs.length === 0 && (
        <p className="text-[#6B7280] text-sm">No audit records found</p>
      )}

      <div className="space-y-3">
        {logs.map((log, index) => (
          <div key={index} className="border rounded-lg p-3 bg-[#F8F9FA]">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-[#3D5A80]">
                {log.action}
              </span>
              <span className="text-[#6B7280]">
                {new Date(log.timestamp).toLocaleString("en-GB")}
              </span>
            </div>

            <div className="text-sm text-[#1F2937] mt-1">
              By: <span className="font-medium">{log.performed_by}</span>
              {log.batch_id && (
                <span className="text-xs text-[#6B7280] ml-2">
                  Batch: {log.batch_id.slice(0, 8)}...
                </span>
              )}
            </div>

            {log.after && (
              <div className="mt-2 text-xs bg-white border rounded p-2 font-mono">
                <pre className="whitespace-pre-wrap">
                  {JSON.stringify(log.after, null, 2)}
                </pre>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}