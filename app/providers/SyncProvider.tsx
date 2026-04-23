"use client";

import { useEffect } from "react";
import { syncQueue } from "../lib/offlineQueue";

export default function SyncProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const handleOnline = () => {
      console.log("Back online. Syncing...");
      syncQueue();
    };

    window.addEventListener("online", handleOnline);

    // Optional: try sync on app load
    syncQueue();

    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  return <>{children}</>;
}