"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { InnerReactComponent } from "./InnerReactComponent";
import { PortalHostElement } from "./PortalHostElement";

// Register components for use in HTML
PortalHostElement.register("InnerReact", InnerReactComponent);

// Raw HTML with web component that auto-mounts React!
const vanillaHtml = `
  <div style="border: 3px dashed #f59e0b; padding: 16px; border-radius: 8px; background: #fffbeb;">
    <div style="background: #f59e0b; color: white; padding: 8px 16px; border-radius: 6px; display: inline-block; margin-bottom: 12px; font-weight: bold;">
      🥬 VANILLA HTML (via ref)
    </div>
    <p style="color: #92400e; margin: 0 0 12px 0;">
      This web component auto-mounts its React component:
    </p>
    <portal-host-element
      label="🧩 Self-Mounting Web Component"
      component="InnerReact"
      props='{"message":"Hello from HTML!","outerCount":0}'
    ></portal-host-element>
  </div>
`;

export default function ReactSandwichDemo() {
  const vanillaContainerRef = useRef<HTMLDivElement>(null);

  // State for updating props
  const [message, setMessage] = useState("Hello from HTML!");
  const [renderCount, setRenderCount] = useState(0);

  // Inject vanilla HTML once
  useEffect(() => {
    if (vanillaContainerRef.current && !vanillaContainerRef.current.innerHTML) {
      vanillaContainerRef.current.innerHTML = vanillaHtml;
    }
  }, []);

  // Update web component props when state changes
  useEffect(() => {
    const el = document.querySelector("portal-host-element") as any;
    if (el?.updateProps) {
      el.updateProps({ message, outerCount: renderCount });
    }
  }, [message, renderCount]);

  const handleRender = () => {
    setRenderCount(c => c + 1);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "700px", fontFamily: "system-ui, sans-serif" }}>
      {/* OUTER REACT LAYER */}
      <div style={{
        border: "3px solid #667eea",
        borderRadius: "12px",
        padding: "20px",
        background: "linear-gradient(135deg, #667eea22 0%, #764ba222 100%)"
      }}>
        <div style={{
          background: "#667eea",
          color: "white",
          padding: "8px 16px",
          borderRadius: "6px",
          display: "inline-block",
          marginBottom: "16px",
          fontWeight: "bold"
        }}>
          🍞 OUTER REACT
        </div>

        <h1 style={{ margin: "0 0 8px 0" }}>React Sandwich V1</h1>
        <p style={{ color: "#666", marginBottom: "8px" }}>
          Outer React → Web Component → Inner React (via createRoot)
        </p>
        <p style={{ color: "#999", marginBottom: "20px", fontSize: "14px" }}>
          <strong>V1 Approach:</strong> Web component owns React - calls createRoot internally
        </p>

        {/* Controls */}
        <div style={{
          background: "white",
          padding: "16px",
          borderRadius: "8px",
          marginBottom: "20px"
        }}>
          <h3 style={{ margin: "0 0 12px 0" }}>Outer React Controls</h3>

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Message to pass to inner React"
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #ddd",
              marginBottom: "12px",
              boxSizing: "border-box"
            }}
          />

          <button
            onClick={handleRender}
            style={{
              background: "#667eea",
              color: "white",
              border: "none",
              padding: "12px 24px",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            Trigger Render ({renderCount})
          </button>
        </div>

        {/* Vanilla HTML layer - injected once via ref */}
        <div ref={vanillaContainerRef} />

        {/* Architecture explanation */}
        <div style={{
          marginTop: "20px",
          padding: "16px",
          background: "white",
          borderRadius: "8px"
        }}>
          <h3 style={{ margin: "0 0 8px 0" }}>How V1 works:</h3>
          <ol style={{ margin: 0, paddingLeft: "20px", lineHeight: "1.8" }}>
            <li><strong>Register</strong> - <code>PortalHostElement.register("InnerReact", Component)</code></li>
            <li><strong>HTML</strong> - <code>&lt;portal-host-element component="InnerReact" props="..."&gt;</code></li>
            <li><strong>Web Component</strong> - Calls <code>createRoot().render()</code> internally</li>
            <li><strong>Updates</strong> - <code>element.updateProps()</code> triggers re-render</li>
          </ol>
          <p style={{ margin: "12px 0 0 0", color: "#666", fontSize: "14px" }}>
            ⚠️ <strong>Caveat:</strong> Web component imports React - not truly framework-agnostic
          </p>
        </div>
      </div>

      <div style={{ marginTop: "20px", display: "flex", gap: "16px" }}>
        <Link to="/sandwich-v2" style={{ color: "#667eea", textDecoration: "none", fontWeight: "bold" }}>
          → Try V2 (Portal-based)
        </Link>
        <Link to="/" style={{ color: "#667eea", textDecoration: "none" }}>
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}
