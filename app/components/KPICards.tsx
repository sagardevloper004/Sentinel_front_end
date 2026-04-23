export default function KPICards({ data }: { data: any[] }) {
  const counts = {
    HIGH: data.filter((d) => d.calculatedRisk === "HIGH").length,
    MEDIUM: data.filter((d) => d.calculatedRisk === "MEDIUM").length,
    LOW: data.filter((d) => d.calculatedRisk === "LOW").length,
  };

  const total = data.length;

  return (
    <div className="grid grid-cols-4 gap-4 mt-6">
      <div className="card border-t-4 border-t-[#1B2A4A]">
        <p className="text-sm text-[#6B7280] mb-1">Total Clients</p>
        <p className="kpi-number text-[#1B2A4A]">{total}</p>
      </div>
      <div className="card border-t-4 border-t-[#9B2226]">
        <p className="text-sm text-[#6B7280] mb-1">High Risk</p>
        <p className="kpi-number text-[#9B2226]">{counts.HIGH}</p>
      </div>
      <div className="card border-t-4 border-t-[#E09F3E]">
        <p className="text-sm text-[#6B7280] mb-1">Medium Risk</p>
        <p className="kpi-number text-[#92400E]">{counts.MEDIUM}</p>
      </div>
      <div className="card border-t-4 border-t-[#2D6A4F]">
        <p className="text-sm text-[#6B7280] mb-1">Low Risk</p>
        <p className="kpi-number text-[#2D6A4F]">{counts.LOW}</p>
      </div>
    </div>
  );
}