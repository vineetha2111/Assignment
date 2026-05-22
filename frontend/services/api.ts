// =====================================
// Health Status Type
// =====================================

// TypeScript type definition
// Defines backend + Ollama status values
export type HealthStatus = {
  backend: "up" | "down";
  ollama: "up" | "down";
};

// =====================================
// Fetch Health Function
// =====================================
export async function fetchHealth(): Promise<HealthStatus> {

  try {
     // =====================================
    // API Call
    // =====================================
    const r = await fetch("/api/health", { cache: "no-store" });
    // =====================================
    // Handle Failed Response
    // =====================================
    if (!r.ok) {
      return { backend: "down", ollama: "down" };
    }
     // =====================================
    // Return JSON Response
    // =====================================
    return await r.json();
    
  } catch {

    return { backend: "down", ollama: "down" };
  }
}
 // =====================================
// Error Detection Regex
// =====================================   

const ERROR_MARKER = /\n?\[(?:ollama error|error): ([^\]]*)\]/;

// =====================================
// Stream Result Type
// =====================================
export type StreamResult = {
  summary: string;
  error: string | null;
};

// =====================================
// Stream Summary Function
// =====================================
export async function streamSummary(
  notes: string,
  onProgress: (text: string) => void,
): Promise<StreamResult> {
 // =====================================
  // API Request
  // =====================================
  const response = await fetch("/api/summarize", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ notes }),
  });
  // =====================================
  // Validate Response Body
  // =====================================
  if (!response.body) {
    return { summary: "", error: "No response body from server" };
  }
  // =====================================
  // Stream Reader Setup
  // =====================================
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let acc = "";
  // =====================================
  // Streaming Loop
  // =====================================
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (!value) continue;
    // =====================================
    // Decode Streamed Chunk
    // =====================================
    acc += decoder.decode(value, { stream: true });
    // =====================================
    // Detect Stream Errors
    // =====================================

    const match = acc.match(ERROR_MARKER);
    if (match) {
      const clean = acc.slice(0, match.index).trim();

    // =====================================
    // Update UI During Streaming
    // =====================================
      onProgress(clean);
  // =====================================
  // Return Final Result
  // =====================================
      return { summary: clean, error: match[1].trim() };
    }

    onProgress(acc);
  }

  return { summary: acc, error: null };
}
