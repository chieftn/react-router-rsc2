"use client";

import { useState, useEffect, type ComponentType } from "react";

function SandwichLoading() {
  return (
    <div style={{ padding: "20px", maxWidth: "700px", fontFamily: "system-ui, sans-serif" }}>
      <div style={{
        border: "3px solid #2196f3",
        borderRadius: "12px",
        padding: "20px",
        background: "linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)"
      }}>
        <p style={{ color: "#666" }}>Loading React Sandwich V2...</p>
      </div>
    </div>
  );
}

// Route export - dynamically imports the demo only on client
export default function ReactSandwichV2Route() {
  const [Demo, setDemo] = useState<ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    import("./ReactSandwichDemo")
      .then((mod) => {
        setDemo(() => mod.default);
      })
      .catch((err) => {
        console.error("Failed to load ReactSandwichDemo:", err);
        setError(err.message);
      });
  }, []);

  if (error) {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        <h2>Error loading demo</h2>
        <pre>{error}</pre>
      </div>
    );
  }

  if (!Demo) {
    return <SandwichLoading />;
  }

  return <Demo />;
}
