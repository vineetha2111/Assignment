// =====================================
// TypeScript Props Definition
// =====================================

// Defines the data received
// from parent component
type Props = {
  summary: string;
  loading: boolean;
};

// =====================================
// SummaryBox Component
// =====================================
export default function SummaryBox({
  summary,
  loading,
}: Props) {
  // =====================================
  // Check If Summary Exists
  // =====================================

  const hasContent = summary.length > 0;


  return (
    <div
      style={{
        background: "white",
        padding: "30px",
        borderRadius: "18px",
        boxShadow: "0px 4px 12px rgba(0,0,0,0.08)",
        whiteSpace: "pre-wrap",
        lineHeight: "1.8",
        minHeight: "500px",
        maxHeight: "600px",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
      }}
    >
 {/* =====================================
          Summary Title
      ===================================== */}
      <h2
        style={{
          fontSize: "28px",
          marginBottom: "20px",
          fontWeight: "bold",
        }}
      >
        AI Summary
      </h2>
    {/* =====================================
          Conditional Rendering
      ===================================== */}

      {hasContent ? (
        <p
          style={{
            fontSize: "16px",
          }}
        >
          {summary}

          {/* =====================================
              Streaming Cursor Animation
          ===================================== */}
          {loading && (
            <span
              style={{
                display: "inline-block",
                width: "8px",
                height: "18px",
                background: "#111",
                marginLeft: "4px",
                verticalAlign: "text-bottom",
                animation: "blink 1s steps(2) infinite",
              }}
            />
          )}
      
        </p>
      ) : (

        // =====================================
        // Empty State UI
        // =====================================
        <p
          style={{
            fontSize: "15px",
            color: "#9ca3af",
            margin: "auto",
          }}
        >
          {loading ? "Streaming..." : "Your summary will appear here."}
        </p>
      )}

    </div>
  );
}
