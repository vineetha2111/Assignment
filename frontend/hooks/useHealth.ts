// =====================================
// Enables Client-Side Rendering
// =====================================

// Required because this file uses React hooks
"use client";

// =====================================
// React Hook Imports
// =====================================
import { useEffect, useState } from "react";
// =====================================
// API Service Imports
// =====================================
import { fetchHealth, type HealthStatus } from "../services/api";

// =====================================
// Custom Hook: useHealth
// =====================================
export function useHealth(pollIntervalMs: number = 5000): {
  status: HealthStatus | null;
  isLoading: boolean;
} {
  // =====================================
  // State Variables
  // =====================================


  const [status, setStatus] = useState<HealthStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {

    let cancelled = false;

    // =====================================
    // Health Check Function
    // =====================================


    async function check() {
      const h = await fetchHealth();
      if (!cancelled) {
        setStatus(h);
        setIsLoading(false);
      }
    }
    // =====================================
    // Initial Health Check
    // =====================================
    check();
    const id = setInterval(check, pollIntervalMs);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [pollIntervalMs]);

// =====================================
  // Return Hook Data
  // =====================================

  return { status, isLoading };
}
