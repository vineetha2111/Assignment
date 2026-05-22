// =====================================
// Enables Client-Side Rendering
// ====================================

"use client";

// =====================================
// React Hooks Import
// =====================================

// useState used for state management
import { useState } from "react";
// =====================================
// Component Imports
// =====================================

// Header UI component
import Header from "../components/Header";
// Component for entering meeting notes
import NotesInput from "../components/NotesInput";

// Component for displaying AI summary

import SummaryBox from "../components/SummaryBox";
// Custom hook for backend/Ollama health check

import { useHealth } from "../hooks/useHealth";


// =====================================
// Home Component
// =====================================

export default function Home() {
  // =====================================
  // State Variables
  // =====================================
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // =====================================
  // Health Monitoring Hook
  // =====================================
  const { status: health } = useHealth(5000);

  // =====================================
  // Service Availability Check
  // =====================================

  // True only if both backend and Ollama are UP
  const allUp =
    health?.backend === "up" && health?.ollama === "up";

  const dotColor = allUp ? "#16a34a" : "#dc2626";
  // =====================================
  // Dynamic Status Message
  // =====================================
  const statusText = !health
    ? "Checking..."
    : allUp
      ? "qwen2.5:1.5b · online"
      : `Backend ${health.backend} · Ollama ${health.ollama}`;

  // =====================================
  // JSX UI Rendering
  // =====================================
  return (
    <main
      style={{
        maxWidth: "1400px",
        margin: "auto",
        padding: "40px",
      }}
    >
{/* =====================================
          Header Section
      ===================================== */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "20px",
          marginBottom: "30px",
        }}
      >

        <Header />

        {/* =====================================
            Health Status Badge
        ===================================== */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "10px 18px",
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "999px",
            fontSize: "14px",
            fontWeight: 500,
            whiteSpace: "nowrap",
            marginTop: "12px",
          }}
        >
          <span
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: dotColor,
              display: "inline-block",
              boxShadow: `0 0 0 4px ${dotColor}22`,
            }}
          />
          {statusText}
        </div>

      </div>
      {/* =====================================
          Error Message Section
      ===================================== */}


      {error && (
        <div
          role="alert"
          style={{
            background: "#fee2e2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            padding: "14px 18px",
            borderRadius: "12px",
            marginBottom: "20px",
            fontSize: "14px",
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      )}
  
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "24px",
          alignItems: "stretch",
        }}
      >
    {/* =====================================
            Notes Input Component
        ===================================== */}
        <NotesInput
          onSummary={setSummary}
          onError={setError}
          loading={loading}
          setLoading={setLoading}
          disabled={!allUp}
        />

        <SummaryBox summary={summary} loading={loading} />

      </div>

    </main>
  );
}
