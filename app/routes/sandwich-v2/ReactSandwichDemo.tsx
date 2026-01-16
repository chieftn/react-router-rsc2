/**
 * ReactSandwichDemo V2 - Portal-based approach
 *
 * The web component is completely framework-agnostic.
 * It just provides a slot and registers with the PortalService.
 * React handles rendering via createPortal.
 */

import { useRef, useEffect, useState } from "react";
import { Link } from "react-router";
import { PortalService } from "./PortalService";
import { PortalRenderer } from "./PortalRenderer";
import { InnerReactComponent } from "./InnerReactComponent";
import "./PortalHostElement"; // Just for side effect (registers custom element)

// Register the component with the service (not with the web component!)
PortalService.registerComponent("InnerReact", InnerReactComponent);

export default function ReactSandwichDemo() {
  const [message, setMessage] = useState("Hello from HTML");
  const [outerCount, setOuterCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const webComponentRef = useRef<HTMLElement | null>(null);

  // Inject raw HTML containing the web component
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.innerHTML = `
        <div style="background: #e8f5e9; padding: 16px; border-radius: 8px; border: 2px solid #4caf50;">
          <span style="background: #4caf50; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;">
            🥬 VANILLA HTML (via ref)
          </span>
          <p style="margin: 12px 0 8px 0;">This web component just provides a slot. React renders via portal!</p>

          <portal-host-v2
            component="InnerReact"
            props='{"message":"Initial from HTML","outerCount":0}'
            label="🎯 Self-Mounting Web Component V2"
          ></portal-host-v2>
        </div>
      `;

      // Get reference to the web component for prop updates
      webComponentRef.current = containerRef.current.querySelector('portal-host-v2');
    }
  }, []);

  // Update props when state changes
  useEffect(() => {
    if (webComponentRef.current) {
      (webComponentRef.current as any).updateProps({ message, outerCount });
    }
  }, [message, outerCount]);

  return (
    <div style={{ padding: "24px", maxWidth: "800px", margin: "0 auto" }}>
      {/* This renders ALL portals for registered web components */}
      <PortalRenderer />

      <div style={{
        border: "3px solid #2196f3",
        borderRadius: "12px",
        padding: "20px",
        background: "linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)"
      }}>
        <span style={{
          background: "#2196f3",
          color: "white",
          padding: "6px 12px",
          borderRadius: "6px",
          fontSize: "14px",
          fontWeight: "bold"
        }}>
          🔵 OUTER REACT
        </span>

        <h1 style={{ margin: "16px 0" }}>React Sandwich V2</h1>
        <p style={{ color: "#666", marginBottom: "8px" }}>
          Outer React → Web Component → Inner React (via createPortal)
        </p>
        <p style={{ color: "#999", marginBottom: "20px", fontSize: "14px" }}>
          <strong>V2 Approach:</strong> Web component is framework-agnostic - React owns the portal
        </p>

        <div style={{ marginBottom: "20px" }}>
          <h3>Outer React Controls</h3>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            style={{ padding: "8px", marginRight: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
          />
          <button
            onClick={() => setOuterCount(c => c + 1)}
            style={{
              padding: "8px 16px",
              background: "#2196f3",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Trigger Render ({outerCount})
          </button>
        </div>

        {/* Raw HTML injected here */}
        <div ref={containerRef} />

        <div style={{ marginTop: "20px", padding: "16px", background: "white", borderRadius: "8px" }}>
          <h4>How V2 works:</h4>
          <ol style={{ margin: 0, paddingLeft: "20px", lineHeight: "1.8" }}>
            <li><strong>Register</strong> - <code>PortalService.registerComponent("InnerReact", Component)</code></li>
            <li><strong>HTML</strong> - <code>&lt;portal-host-v2 component="InnerReact" props='...'&gt;</code></li>
            <li><strong>Web Component</strong> - Registers slot with PortalService (no React knowledge!)</li>
            <li><strong>PortalRenderer</strong> - Subscribes to service, renders portals</li>
            <li><strong>Updates</strong> - <code>element.updateProps()</code> → service → React re-renders</li>
          </ol>
          <p style={{ marginTop: "12px", color: "#666", fontSize: "14px" }}>
            ✨ <strong>Benefit:</strong> Web component is 100% framework-agnostic!
          </p>
        </div>
      </div>

      <div style={{ marginTop: "20px", display: "flex", gap: "16px" }}>
        <Link to="/sandwich-v1" style={{ color: "#2196f3", textDecoration: "none", fontWeight: "bold" }}>
          ← Try V1 (createRoot-based)
        </Link>
        <Link to="/" style={{ color: "#2196f3", textDecoration: "none" }}>
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}
