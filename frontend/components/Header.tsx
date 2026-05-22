// =====================================
// Header Component
// =====================================

// Reusable UI component
// Displays application title and subtitle
export default function Header() {

  return (
    <div
      style={{
        marginBottom: "40px",
      }}
    >
 {/* =====================================
          Main Heading
      ===================================== */}
      <h1
        style={{
          fontSize: "48px",
          fontWeight: "bold",
          marginBottom: "10px",
        }}
      >
        AI Meeting Notes Summarizer
      </h1>

      {/* =====================================
          Subtitle / Description
      ===================================== */}
      <p
        style={{
          fontSize: "20px",
          color: "#4b5563",
        }}
      >
        Generate AI-powered summaries, action items, and decisions instantly.
      </p>

    </div>
  );
}