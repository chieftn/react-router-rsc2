"use client";

import { useState, useEffect, type ComponentType } from "react";

function SandwichLoading() {
  return (
    <div style={{ padding: "20px", maxWidth: "700px", fontFamily: "system-ui, sans-serif" }}>
      <div style={{
        border: "3px solid #667eea",
        borderRadius: "12px",
        padding: "20px",
        background: "linear-gradient(135deg, #667eea22 0%, #764ba222 100%)"
      }}>
        <p style={{ color: "#666" }}>Loading React Sandwich...</p>
      </div>
    </div>
  );
}

// Route export - dynamically imports the demo only on client
export default function ReactSandwichRoute() {
  const [Demo, setDemo] = useState<ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log("useEffect fired, starting dynamic import...");

    import("./ReactSandwichDemo")
      .then((mod) => {
        console.log("Import succeeded, module:", mod);
        setDemo(() => mod.default);
      })
      .catch((err) => {
        console.error("Import failed:", err);
        setError(err.message);
      });
  }, []);

  console.log("Render - Demo:", Demo, "Error:", error);

  if (error) {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        <h2>Error loading component:</h2>
        <pre>{error}</pre>
      </div>
    );
  }

  if (!Demo) {
    return <SandwichLoading />;
  }

  return <Demo />;
}
