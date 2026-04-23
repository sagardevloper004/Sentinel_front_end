"use client";
import { useState } from "react";

export default function CSVUploader({ onUploadSuccess }: any) {
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleFile = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("http://localhost:8000/api/upload-csv", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResult(data);

      // Refresh table after upload
      onUploadSuccess && onUploadSuccess();
    } catch (err) {
      console.error("Upload failed:", err);
      setResult({ error: "Upload failed — is the backend running?" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card mt-6">
      <h3 className="font-semibold text-[#1B2A4A] mb-3">Import CSV Data</h3>
      <p className="text-sm text-[#6B7280] mb-4">
        Upload the client onboarding CSV to bulk-import and assess all records
      </p>

      <label className="inline-flex items-center gap-2 px-5 py-3 bg-[#1B2A4A] text-white rounded-lg cursor-pointer hover:bg-[#3D5A80] transition font-medium text-sm">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        {uploading ? "Uploading..." : "Choose CSV File"}
        <input
          type="file"
          accept=".csv"
          onChange={handleFile}
          className="hidden"
          disabled={uploading}
        />
      </label>

      {/* Upload results */}
      {result && !result.error && (
        <div className="mt-4 p-4 bg-[#F8F9FA] rounded-lg border text-sm">
          <div className="flex gap-6">
            <span>
              <strong className="text-[#2D6A4F]">{result.processed}</strong> records processed
            </span>
            {result.skipped > 0 && (
              <span>
                <strong className="text-[#E09F3E]">{result.skipped}</strong> skipped
              </span>
            )}
            {result.risk_mismatches > 0 && (
              <span>
                <strong className="text-[#9B2226]">{result.risk_mismatches}</strong> risk mismatches found
              </span>
            )}
          </div>
        </div>
      )}

      {result && result.error && (
        <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200 text-sm text-[#9B2226]">
          {result.error}
        </div>
      )}
    </div>
  );
}
