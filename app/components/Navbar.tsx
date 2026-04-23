"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const path = usePathname();

  const linkClass = (route: string) =>
    `px-5 py-3 rounded-lg text-sm font-medium transition-all ${
      path === route
        ? "bg-[#1B2A4A] text-white shadow-sm"
        : "text-[#6B7280] hover:bg-gray-100 hover:text-[#1B2A4A]"
    }`;

  return (
    <nav className="page-container pb-0 flex gap-2">
      <Link href="/" className={linkClass("/")}>
        Dashboard
      </Link>
      <Link href="/onboarding" className={linkClass("/onboarding")}>
        + New Onboarding
      </Link>
    </nav>
  );
}