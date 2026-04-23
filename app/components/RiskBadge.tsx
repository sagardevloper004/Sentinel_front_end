export default function RiskBadge({ risk }: { risk: string }) {
  if (!risk) return <span className="text-[#6B7280] text-sm">—</span>;

  const classes =
    risk === "HIGH"
      ? "badge-high"
      : risk === "MEDIUM"
        ? "badge-medium"
        : "badge-low";

  return <span className={`badge ${classes}`}>{risk}</span>;
}