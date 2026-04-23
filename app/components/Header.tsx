export default function Header() {
  return (
    <div className="bg-[#1B2A4A] text-white px-6 py-5 rounded-lg mb-6 flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Halcyon
          <span className="font-normal"> Capital Partners</span>
        </h1>
        <p className="text-[#6B7280] text-sm font-normal mt-0.5">
          SENTINEL Onboarding
        </p>
      </div>
      <div className="text-right text-sm text-gray-300">
        <p>{new Date().toLocaleDateString("en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>
    </div>
  );
}