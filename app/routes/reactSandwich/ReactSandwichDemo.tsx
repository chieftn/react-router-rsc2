"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { InnerReactComponent } from "./InnerReactComponent";
import "./PortalHostElement"; // Self-bootstrapping - registers <portal-host-element>

// Raw HTML with web component directly inside
const vanillaHtml = `
  <div style="border: 3px dashed #f59e0b; padding: 16px; border-radius: 8px; background: #fffbeb;">
    <div style="background: #f59e0b; color: white; padding: 8px 16px; border-radius: 6px; display: inline-block; margin-bottom: 12px; font-weight: bold;">
      🥬 VANILLA HTML (via ref)
    </div>
    <p style="color: #92400e; margin: 0 0 12px 0;">
      This HTML contains a web component tag directly:
    </p>
    <portal-host-element label="🧩 Web Component (in raw HTML)"></portal-host-element>
  </div>
`;

export default function ReactSandwichDemo() {
  const vanillaContainerRef = useRef<HTMLDivElement>(null);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  // Shared state passed to inner React
  const [message, setMessage] = useState("Hello from the sandwich!");
  const [renderCount, setRenderCount] = useState(0);

  // Inject vanilla HTML once, then get portal target
  useEffect(() => {
    if (vanillaContainerRef.current && !vanillaContainerRef.current.innerHTML) {
      vanillaContainerRef.current.innerHTML = vanillaHtml;

      // Get portal target after HTML is injected
      setTimeout(() => {
        const el = document.querySelector("portal-host-element") as any;
        const target = el?.getPortalTarget?.();
        if (target) {
          setPortalTarget(target);
        }
      }, 0);
    }
  }, []);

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

        <h1 style={{ margin: "0 0 8px 0" }}>React Sandwich Demo</h1>
        <p style={{ color: "#666", marginBottom: "20px" }}>
          Outer React → Web Component → Inner React (via portal)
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

        {/* Inner React via portal */}
        {portalTarget && createPortal(
          <InnerReactComponent message={message} outerCount={renderCount} />,
          portalTarget
        )}

        {/* Architecture explanation */}
        <div style={{
          marginTop: "20px",
          padding: "16px",
          background: "white",
          borderRadius: "8px"
        }}>
          <h3 style={{ margin: "0 0 8px 0" }}>How it works:</h3>
          <ol style={{ margin: 0, paddingLeft: "20px", lineHeight: "1.8" }}>
            <li><strong>Outer React</strong> - This component renders normally</li>
            <li><strong>ref + innerHTML</strong> - Injects raw HTML once (not dangerouslySetInnerHTML)</li>
            <li><strong>Browser</strong> - Upgrades the custom element tag when JS loads</li>
            <li><strong>createPortal()</strong> - Renders inner React into the web component</li>
            <li>✅ <em>Same React tree - shared context, automatic updates!</em></li>
          </ol>
        </div>
      </div>

      <div style={{ marginTop: "20px" }}>
        <Link to="/" style={{ color: "#667eea", textDecoration: "none", fontWeight: "bold" }}>
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}

