// Import global CSS file
// Applies styles across entire application

import "./globals.css";

// Metadata used by Next.js
// Helps define browser tab title and SEO info
export const metadata = {
  // Browser tab title
  title: "AI Meeting Notes Summarizer",
  // Application description
  description: "AI-powered meeting notes summarizer using Ollama and FastAPI",
};
// =====================================
// Root Layout Component
// =====================================

// Main layout wrapper for the entire app
export default function RootLayout({
  children,
}: {
   // TypeScript type definition
  children: React.ReactNode;
}) {

  return (
    // Root HTML document structure
    <html lang="en">

      <body>
        {children}
      </body>

    </html>
  );
}