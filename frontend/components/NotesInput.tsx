
// =====================================
// Enables Client-Side Rendering
// =====================================

// Required because this component uses React hooks

"use client";
// =====================================
// React Hook Import
// =====================================

import { useState } from "react";
// =====================================
// API Service Import
// =====================================
import { streamSummary } from "../services/api";


// =====================================
// TypeScript Props Type
// =====================================
type Props = {
  onSummary: (s: string) => void;
  onError: (e: string | null) => void;
  loading: boolean;
  setLoading: (b: boolean) => void;
  disabled: boolean;
};

// =====================================
// NotesInput Component
// =====================================
export default function NotesInput({
  onSummary,
  onError,
  loading,
  setLoading,
  disabled,
}: Props) {

  // =====================================
  // Local State Variables
  // =====================================

  const [notes, setNotes] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);


  // =====================================
  // Summarization Handler
  // =====================================
  async function handleSummarize() {

    setInputError(null);
    onError(null);
    // =====================================
    // Input Validation
    // =====================================

    if (!notes.trim()) {
      setInputError("Please enter meeting notes before summarizing.");
      return;
    }
    // =====================================
    // Start Loading State
    // =====================================
    setLoading(true);
    onSummary("");

    try {

      const result = await streamSummary(notes, onSummary);
      // =====================================
      // Handle API Errors
      // =====================================

      if (result.error) {
        onError(result.error);
        onSummary("");
      }

    } catch (error) {

      // =====================================
      // Handle Unexpected Errors
      // =====================================
      console.error(error);
      onError(
        error instanceof Error ? error.message : "Request failed unexpectedly.",
      );

    } finally {
      // =====================================
      // Stop Loading State
      // =====================================


      setLoading(false);
    }
  }
  // =====================================
  // Disable Button Logic
  // =====================================


  const buttonDisabled = loading || disabled;


  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
 {/* =====================================
          Meeting Notes Textarea
      ===================================== */}
      <textarea
        value={notes}
        onChange={(e) => {
          setNotes(e.target.value);
          if (inputError) setInputError(null);
        }}
        placeholder="Paste meeting transcript here..."
        style={{
          width: "100%",
          flex: 1,
          minHeight: "500px",
          padding: "20px",
          borderRadius: "16px",
          border: `2px solid ${inputError ? "#dc2626" : "#d1d5db"}`,
          fontSize: "16px",
          resize: "none",
          outline: "none",
          background: "white",
          marginBottom: inputError ? "8px" : "20px",
          boxSizing: "border-box",
          fontFamily: "inherit",
        }}
      />
 {/* =====================================
          Input Validation Error
      ===================================== */}

      {inputError && (
        <p
          role="alert"
          style={{
            color: "#dc2626",
            fontSize: "14px",
            marginBottom: "20px",
          }}
        >
          {inputError}
        </p>
      )}
      {/* =====================================
          Generate Summary Button
      ===================================== */}

      <button
        type="button"
        onClick={handleSummarize}
        disabled={buttonDisabled}
        style={{
          backgroundColor: buttonDisabled ? "#6b7280" : "black",
          color: "white",
          padding: "14px 24px",
          border: "none",
          borderRadius: "12px",
          fontSize: "16px",
          cursor: buttonDisabled ? "not-allowed" : "pointer",
          alignSelf: "flex-start",
        }}
      >
        {
          loading
          ? "Generating..."
          : "Generate Summary"
        }
      </button>

    </div>
  );
}
