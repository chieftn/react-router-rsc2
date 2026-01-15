"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { VanillaContainer } from "./VanillaContainer";
import { InnerReactComponent } from "./InnerReactComponent";

type Mode = "portal" | "worker";

/**
 * React Sandwich Demo
 *
 * VanillaContainer now uses <portal-host-element> web component internally.
 * Two modes available:
 *
 * PORTAL MODE:
 * 🍞 Outer React → 🧩 VanillaContainer (web component) → 🍞 Inner React (Portal)
 * - Same React instance, full interactivity
 * - Web component handles DOM/styling
 *
 * WORKER MODE:
 * 🍞 Outer React → 🧩 VanillaContainer (web component) → 🍞 Inner React (Worker)
 * - Separate React in Web Worker
 * - Off-main-thread, string-only output
 */

export default function ReactSandwichDemo() {
  const [mode, setMode] = useState<Mode>("portal");

  const containerRef = useRef<HTMLDivElement>(null);
  const vanillaRef = useRef<VanillaContainer | null>(null);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [workerReady, setWorkerReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Shared state
  const [message, setMessage] = useState("Hello from the sandwich!");
  const [renderCount, setRenderCount] = useState(0);

  // Initialize VanillaContainer (now uses web component internally)
  useEffect(() => {
    if (!containerRef.current) return;

    // Clean up previous instance
    vanillaRef.current?.destroy();
    setPortalTarget(null);
    setWorkerReady(false);

    const options = mode === "worker"
      ? {
          workerUrl: new URL('./worker.ts', import.meta.url).href,
          label: "🧩 Web Component + Worker",
          onReady: () => setWorkerReady(true),
          onError: (err: string) => setError(err),
        }
      : {
          label: "🧩 Web Component (Portal Host)",
          onReady: () => {
            const target = vanillaRef.current?.getPortalTarget();
            if (target) setPortalTarget(target);
          },
        };

    vanillaRef.current = new VanillaContainer(containerRef.current, options);

    return () => {
      vanillaRef.current?.destroy();
      vanillaRef.current = null;
    };
  }, [mode]);

  // Send renders to worker when in worker mode
  useEffect(() => {
    if (mode === "worker" && vanillaRef.current && workerReady) {
      vanillaRef.current.render(message, renderCount);
    }
  }, [mode, message, renderCount, workerReady]);

  const handleRender = () => {
    setRenderCount(c => c + 1);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "700px", fontFamily: "system-ui, sans-serif" }}>
      {/* OUTER REACT LAYER - SSR */}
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
          🍞 OUTER REACT (SSR)
        </div>

        <h1 style={{ margin: "0 0 8px 0" }}>React Sandwich Demo</h1>
        <p style={{ color: "#666", marginBottom: "20px" }}>
          VanillaContainer now uses &lt;portal-host-element&gt; web component internally.
        </p>

        {/* Mode Toggle */}
        <div style={{
          background: "white",
          padding: "16px",
          borderRadius: "8px",
          marginBottom: "20px"
        }}>
          <h3 style={{ margin: "0 0 12px 0" }}>Choose Mode</h3>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={() => setMode("portal")}
              style={{
                flex: 1,
                background: mode === "portal" ? "#38ef7d" : "#eee",
                color: mode === "portal" ? "white" : "#666",
                border: "none",
                padding: "12px",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              🔗 Portal Mode
              <br />
              <small style={{ fontWeight: "normal", opacity: 0.8 }}>Same React, Full Interactivity</small>
            </button>
            <button
              onClick={() => setMode("worker")}
              style={{
                flex: 1,
                background: mode === "worker" ? "#667eea" : "#eee",
                color: mode === "worker" ? "white" : "#666",
                border: "none",
                padding: "12px",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              ⚙️ Worker Mode
              <br />
              <small style={{ fontWeight: "normal", opacity: 0.8 }}>Separate React, Off-Thread</small>
            </button>
          </div>
        </div>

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
            disabled={mode === "worker" && !workerReady}
            style={{
              background: (mode === "portal" || workerReady) ? "#667eea" : "#ccc",
              color: "white",
              border: "none",
              padding: "12px 24px",
              borderRadius: "6px",
              cursor: (mode === "portal" || workerReady) ? "pointer" : "not-allowed",
              fontWeight: "bold",
              marginRight: "8px"
            }}
          >
            Trigger Render ({renderCount})
          </button>

          {mode === "worker" && (
            <span style={{
              color: workerReady ? "#38ef7d" : "#ff6b6b",
              fontSize: "14px"
            }}>
              {workerReady ? "✓ Worker Ready" : "⏳ Worker Loading..."}
            </span>
          )}
        </div>

        {error && (
          <div style={{
            background: "#fee",
            border: "1px solid #fcc",
            padding: "12px",
            borderRadius: "6px",
            marginBottom: "16px",
            color: "#c00"
          }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* VanillaContainer mounts the web component here */}
        <div ref={containerRef} style={{ background: "white" }} />

        {/* Portal mode: render React into the web component's slot */}
        {mode === "portal" && portalTarget && createPortal(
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
          <h3 style={{ margin: "0 0 8px 0" }}>
            {mode === "portal" ? "Portal Mode" : "Worker Mode"} - How it works:
          </h3>
          {mode === "portal" ? (
            <ol style={{ margin: 0, paddingLeft: "20px", lineHeight: "1.8" }}>
              <li><strong>Outer React</strong> - This component renders normally</li>
              <li><strong>VanillaContainer</strong> - Creates &lt;portal-host-element&gt; web component</li>
              <li><strong>Web Component</strong> - Provides a portal slot via getPortalTarget()</li>
              <li><strong>createPortal()</strong> - Renders inner React into the slot</li>
              <li>✅ <em>Same React instance - full interactivity!</em></li>
            </ol>
          ) : (
            <ol style={{ margin: 0, paddingLeft: "20px", lineHeight: "1.8" }}>
              <li><strong>Outer React</strong> - This component renders normally</li>
              <li><strong>VanillaContainer</strong> - Creates web component + spawns Worker</li>
              <li><strong>Web Worker</strong> - Runs separate React + renderToString()</li>
              <li><strong>postMessage</strong> - Sends HTML back, injected into slot</li>
              <li>⚠️ <em>Separate React - no interactivity (string only)!</em></li>
            </ol>
          )}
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
