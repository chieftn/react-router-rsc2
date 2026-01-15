import { Link } from "react-router";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

export default function CreateElement() {
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);
  const [showPortal, setShowPortal] = useState(false);
  const [portalContent, setPortalContent] = useState("Hello from Portal!");

  useEffect(() => {
    // Programmatically create a portal container in the document body
    const container = document.createElement("div");
    container.id = "dynamic-portal-root";
    container.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
      color: white;
      max-width: 300px;
      z-index: 9999;
    `;

    document.body.appendChild(container);
    setPortalContainer(container);

    // Cleanup: remove the container when component unmounts
    return () => {
      document.body.removeChild(container);
    };
  }, []);

  const portalElement = showPortal && portalContainer && createPortal(
    <div>
      <h3 style={{ margin: "0 0 10px 0", fontSize: "18px" }}>🌀 Dynamic Portal</h3>
      <p style={{ margin: "0 0 10px 0", fontSize: "14px" }}>{portalContent}</p>
      <button
        onClick={() => setShowPortal(false)}
        style={{
          background: "white",
          color: "#667eea",
          border: "none",
          padding: "8px 16px",
          borderRadius: "6px",
          cursor: "pointer",
          fontWeight: "bold"
        }}
      >
        Close Portal
      </button>
    </div>,
    portalContainer
  );

  return (
    <div style={{ padding: "20px", maxWidth: "600px" }}>
      <h1>Create Element - Portal Demo</h1>
      <p>This route demonstrates programmatically creating a React portal.</p>

      <div style={{ marginTop: "20px", padding: "20px", background: "#f0f0f0", borderRadius: "8px" }}>
        <h2>Portal Controls</h2>

        <div style={{ marginBottom: "15px" }}>
          <input
            type="text"
            value={portalContent}
            onChange={(e) => setPortalContent(e.target.value)}
            placeholder="Enter portal content"
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "4px",
              border: "1px solid #ccc",
              marginBottom: "10px"
            }}
          />
        </div>

        <button
          onClick={() => setShowPortal(!showPortal)}
          disabled={!portalContainer}
          style={{
            background: showPortal ? "#dc3545" : "#667eea",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "6px",
            cursor: portalContainer ? "pointer" : "not-allowed",
            fontWeight: "bold",
            fontSize: "14px"
          }}
        >
          {showPortal ? "Hide Portal" : "Show Portal"}
        </button>

        <p style={{ marginTop: "15px", fontSize: "14px", color: "#666" }}>
          The portal renders in a dynamically created container attached to document.body,
          outside the normal component hierarchy.
        </p>
      </div>

      {portalElement}

      <div style={{ marginTop: "30px" }}>
        <Link to="/" style={{ color: "#667eea", textDecoration: "none", fontWeight: "bold" }}>
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}
