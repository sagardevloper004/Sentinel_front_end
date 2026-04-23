"use client";
import { useState } from "react";
import AuditLogViewer from "./AuditLogViewer";
import { saveOffline } from "../lib/offlineQueue";

const SOURCE_OF_FUNDS_OPTIONS = [
  "Employment",
  "Business Income",
  "Investment Returns",
  "Inheritance",
  "Property Sale",
  "Pension",
  "Gift",
  "Other",
];

const KYC_STATUS_OPTIONS = [
  { value: "APPROVED", label: "Approved" },
  { value: "PENDING", label: "Pending" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ENHANCED_DUE_DILIGENCE", label: "Enhanced Due Diligence" },
];

const BRANCH_OPTIONS = [
  "Canary Wharf",
  "Mayfair",
  "City of London",
  "Westminster",
];

export default function OnboardingForm({ onSuccess }: any) {
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [risk, setRisk] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("");
  const [reasons, setReasons] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    client_name: "",
    client_type: "",
    country_of_tax_residence: "",
    annual_income: "",
    source_of_funds: "",

    branch: "",
    onboarding_date: new Date().toISOString().slice(0, 10),
    relationship_manager: "",

    kyc_status: "",
    documentation_complete: false,
    id_verification_date: "",

    pep_status: false,
    sanctions_screening_match: false,
    adverse_media_flag: false,
  });

  const validate = () => {
    const newErrors: any = {};

    if (!form.client_name.trim())
      newErrors.client_name = "Client name is required";
    if (!form.client_type) newErrors.client_type = "Client type is required";
    if (!form.country_of_tax_residence.trim())
      newErrors.country_of_tax_residence = "Country is required";
    if (!form.relationship_manager.trim())
      newErrors.relationship_manager = "Relationship Manager is required";
    if (!form.annual_income) {
      newErrors.annual_income = "Annual income is required";
    } else if (isNaN(Number(form.annual_income))) {
      newErrors.annual_income = "Must be a number";
    }
    if (!form.source_of_funds)
      newErrors.source_of_funds = "Source of funds is required";
    if (!form.branch) newErrors.branch = "Branch is required";
    if (!form.kyc_status) newErrors.kyc_status = "KYC status is required";

    return newErrors;
  };

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error on change
    setErrors((prev: any) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      ...form,
      annual_income: Number(form.annual_income),
      onboarding_date: form.onboarding_date || null,
      id_verification_date: form.id_verification_date || null,
    };

    try {
      setLoading(true);

      const res = await fetch("http://localhost:8000/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Server error");

      const data = await res.json();

      setRisk(data.risk);
      setReasons(data.reasons || []);
      setSelectedClientId(data.client_id);
      setSubmitted(true);
      onSuccess && onSuccess();
    } catch (err) {
      // Offline fallback: save locally
      console.warn("Server unavailable, saving offline", err);
      saveOffline(payload);
      setRisk("PENDING_SYNC");
      setReasons(["Saved locally — will sync when back online"]);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({
      client_name: "",
      client_type: "",
      country_of_tax_residence: "",
      annual_income: "",
      source_of_funds: "",
      branch: "",
      onboarding_date: new Date().toISOString().slice(0, 10),
      relationship_manager: "",
      kyc_status: "",
      documentation_complete: false,
      id_verification_date: "",
      pep_status: false,
      sanctions_screening_match: false,
      adverse_media_flag: false,
    });
    setErrors({});
    setRisk("");
    setReasons([]);
    setSubmitted(false);
    setSelectedClientId("");
  };

  const inputClass = (field: string) =>
    `w-full p-3 border rounded-lg outline-none transition-all focus:ring-2 focus:ring-[#3D5A80] focus:border-[#3D5A80] ${
      errors[field] ? "border-[#9B2226] bg-red-50" : "border-gray-300"
    }`;

  const riskColor =
    risk === "HIGH"
      ? "text-[#9B2226] bg-[#FEE2E2]"
      : risk === "MEDIUM"
        ? "text-[#92400E] bg-[#FEF3C7]"
        : risk === "PENDING_SYNC"
          ? "text-[#6B7280] bg-gray-100"
          : "text-[#2D6A4F] bg-[#D1FAE5]";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-[22px] font-bold text-[#1B2A4A]">
          New Client Onboarding
        </h2>
        <p className="text-sm text-[#6B7280] mt-1">
          Enter client details for KYC screening and risk assessment
        </p>
      </div>

      {/* Success state */}
      {submitted && risk && (
        <div className={`card border-l-4 ${
          risk === "HIGH" ? "border-l-[#9B2226]" : risk === "MEDIUM" ? "border-l-[#E09F3E]" : "border-l-[#2D6A4F]"
        }`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-[#1B2A4A]">Assessment Complete</h3>
            <button
              onClick={handleReset}
              className="text-sm px-4 py-2 bg-[#1B2A4A] text-white rounded-lg hover:bg-[#3D5A80] transition"
            >
              + New Assessment
            </button>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <span className="text-sm text-[#6B7280]">Risk Classification:</span>
            <span className={`badge ${riskColor} text-lg font-bold px-4 py-2 rounded-lg`}>
              {risk}
            </span>
          </div>

          {reasons.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-[#6B7280] mb-2">Triggered Rules:</p>
              <ul className="space-y-1">
                {reasons.map((reason, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-2 text-sm text-[#1F2937]"
                  >
                    <span className={`w-2 h-2 rounded-full ${
                      risk === "HIGH" ? "bg-[#9B2226]" : risk === "MEDIUM" ? "bg-[#E09F3E]" : "bg-[#2D6A4F]"
                    }`}></span>
                    {reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <AuditLogViewer clientId={selectedClientId} />
        </div>
      )}

      {/* Form (show when not submitted) */}
      {!submitted && (
        <>
          {/* Basic Info */}
          <div className="card">
            <h3 className="font-semibold text-[#1B2A4A] mb-4 pb-2 border-b">
              Client Information
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="form-label block mb-1">Client Name *</label>
                <input
                  name="client_name"
                  placeholder="Full name"
                  value={form.client_name}
                  onChange={handleChange}
                  className={inputClass("client_name")}
                />
                {errors.client_name && (
                  <p className="text-[#9B2226] text-xs mt-1">{errors.client_name}</p>
                )}
              </div>

              <div>
                <label className="form-label block mb-1">Client Type *</label>
                <select
                  name="client_type"
                  value={form.client_type}
                  onChange={handleChange}
                  className={inputClass("client_type")}
                >
                  <option value="">Select type</option>
                  <option value="INDIVIDUAL">Individual</option>
                  <option value="ENTITY">Entity</option>
                </select>
                {errors.client_type && (
                  <p className="text-[#9B2226] text-xs mt-1">{errors.client_type}</p>
                )}
              </div>

              <div>
                <label className="form-label block mb-1">
                  Country of Tax Residence *
                </label>
                <input
                  name="country_of_tax_residence"
                  placeholder="e.g. United Kingdom"
                  value={form.country_of_tax_residence}
                  onChange={handleChange}
                  className={inputClass("country_of_tax_residence")}
                />
                {errors.country_of_tax_residence && (
                  <p className="text-[#9B2226] text-xs mt-1">
                    {errors.country_of_tax_residence}
                  </p>
                )}
              </div>

              <div>
                <label className="form-label block mb-1">
                  Annual Income (GBP) *
                </label>
                <input
                  type="number"
                  name="annual_income"
                  placeholder="e.g. 150000"
                  value={form.annual_income}
                  onChange={handleChange}
                  className={inputClass("annual_income")}
                />
                {errors.annual_income && (
                  <p className="text-[#9B2226] text-xs mt-1">
                    {errors.annual_income}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="form-label block mb-1">
                  Source of Funds *
                </label>
                <select
                  name="source_of_funds"
                  value={form.source_of_funds}
                  onChange={handleChange}
                  className={inputClass("source_of_funds")}
                >
                  <option value="">Select source</option>
                  {SOURCE_OF_FUNDS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {errors.source_of_funds && (
                  <p className="text-[#9B2226] text-xs mt-1">
                    {errors.source_of_funds}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* KYC Details */}
          <div className="card">
            <h3 className="font-semibold text-[#1B2A4A] mb-4 pb-2 border-b">
              KYC Details
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="form-label block mb-1">Branch *</label>
                <select
                  name="branch"
                  value={form.branch}
                  onChange={handleChange}
                  className={inputClass("branch")}
                >
                  <option value="">Select branch</option>
                  {BRANCH_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                {errors.branch && (
                  <p className="text-[#9B2226] text-xs mt-1">{errors.branch}</p>
                )}
              </div>

              <div>
                <label className="form-label block mb-1">
                  Relationship Manager *
                </label>
                <input
                  name="relationship_manager"
                  value={form.relationship_manager}
                  onChange={handleChange}
                  placeholder="Enter RM name"
                  className={inputClass("relationship_manager")}
                />
                {errors.relationship_manager && (
                  <p className="text-[#9B2226] text-xs mt-1">
                    {errors.relationship_manager}
                  </p>
                )}
              </div>

              <div>
                <label className="form-label block mb-1">Onboarding Date</label>
                <input
                  type="date"
                  name="onboarding_date"
                  value={form.onboarding_date}
                  onChange={handleChange}
                  className={inputClass("onboarding_date")}
                />
              </div>

              <div>
                <label className="form-label block mb-1">
                  ID Verification Date
                </label>
                <input
                  type="date"
                  name="id_verification_date"
                  value={form.id_verification_date}
                  onChange={handleChange}
                  className={inputClass("id_verification_date")}
                />
              </div>

              <div>
                <label className="form-label block mb-1">KYC Status *</label>
                <select
                  name="kyc_status"
                  value={form.kyc_status}
                  onChange={handleChange}
                  className={inputClass("kyc_status")}
                >
                  <option value="">Select status</option>
                  {KYC_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {errors.kyc_status && (
                  <p className="text-[#9B2226] text-xs mt-1">
                    {errors.kyc_status}
                  </p>
                )}
              </div>

              <div className="flex items-end">
                <label className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 w-full">
                  <input
                    type="checkbox"
                    name="documentation_complete"
                    checked={form.documentation_complete}
                    onChange={handleChange}
                    className="accent-[#1B2A4A] w-5 h-5"
                  />
                  <span className="text-sm">Documentation Complete</span>
                </label>
              </div>
            </div>
          </div>

          {/* Risk Indicators */}
          <div className="card">
            <h3 className="font-semibold text-[#1B2A4A] mb-2 pb-2 border-b">
              Risk Indicators
            </h3>
            <p className="text-xs text-[#6B7280] mb-4">
              These flags trigger automatic risk classification per regulatory criteria
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  name: "pep_status",
                  label: "Politically Exposed Person",
                  short: "PEP",
                },
                {
                  name: "sanctions_screening_match",
                  label: "Sanctions Screening Match",
                  short: "Sanctions",
                },
                {
                  name: "adverse_media_flag",
                  label: "Adverse Media Flag",
                  short: "Adverse Media",
                },
              ].map((item) => (
                <label
                  key={item.name}
                  className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    (form as any)[item.name]
                      ? "border-[#9B2226] bg-red-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    name={item.name}
                    checked={(form as any)[item.name]}
                    onChange={handleChange}
                    className="accent-[#9B2226] w-5 h-5"
                  />
                  <div>
                    <div className="text-sm font-semibold">{item.short}</div>
                    <div className="text-xs text-[#6B7280]">{item.label}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-[#1B2A4A] hover:bg-[#3D5A80] text-white py-4 rounded-lg font-semibold text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
                Processing...
              </span>
            ) : (
              "Assess Risk & Create Record"
            )}
          </button>
        </>
      )}
    </div>
  );
}
