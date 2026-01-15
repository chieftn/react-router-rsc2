"use client";

import { useEffect, useRef, useState } from "react";
import { createRoot, Root } from "react-dom/client";
import { Link } from "react-router";
import { InnerReactComponent } from "./InnerReactComponent";
import "./PortalHostElement"; // Self-bootstrapping - registers <portal-host-element>

// Raw HTML with web component directly inside
const vanillaHtml = `
  <div style="border: 3px dashed #f59e0b; padding: 16px; border-radius: 8px; background: #fffbeb;">
    <div style="background: #f59e0b; color: white; padding: 8px 16px; border-radius: 6px; display: inline-block; margin-bottom: 12px; font-weight: bold;">
      🥬 VANILLA HTML (dangerouslySetInnerHTML)
    </div>
    <p style="color: #92400e; margin: 0 0 12px 0;">
      This HTML contains a web component tag directly:
    </p>
    <portal-host-element label="🧩 Web Component (in raw HTML)"></portal-host-element>
  </div>
`;

export default function ReactSandwichDemo() {
  const innerRootRef = useRef<Root | null>(null);
  const vanillaContainerRef = useRef<HTMLDivElement>(null);

  // Shared state passed to inner React
  const [message, setMessage] = useState("Hello from the sandwich!");
  const [renderCount, setRenderCount] = useState(0);

  // Inject vanilla HTML once (not on every render)
  useEffect(() => {
    if (vanillaContainerRef.current && !vanillaContainerRef.current.innerHTML) {
      vanillaContainerRef.current.innerHTML = vanillaHtml;
    }
  }, []);

  // Create the inner React root and render
  useEffect(() => {
    const timer = setTimeout(() => {
      const el = document.querySelector("portal-host-element") as any;
      const target = el?.getPortalTarget?.();
      if (target && !innerRootRef.current) {
        innerRootRef.current = createRoot(target);
        innerRootRef.current.render(
          <InnerReactComponent message={message} outerCount={renderCount} />
        );
      }
    }, 0);
    return () => {
      clearTimeout(timer);
      innerRootRef.current?.unmount();
      innerRootRef.current = null;
    };
  }, []);

  // Re-render inner React when state changes
  useEffect(() => {
    if (innerRootRef.current) {
      innerRootRef.current.render(
        <InnerReactComponent message={message} outerCount={renderCount} />
      );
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

        {/* Inner React is rendered via createRoot in useEffect */}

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
            <li><strong>dangerouslySetInnerHTML</strong> - Injects raw HTML containing &lt;portal-host-element&gt;</li>
            <li><strong>Browser</strong> - Upgrades the custom element tag when JS loads</li>
            <li><strong>createRoot()</strong> - Creates a separate React root inside the web component</li>
            <li>⚠️ <em>Separate React tree - state sync done manually via useEffect</em></li>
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

