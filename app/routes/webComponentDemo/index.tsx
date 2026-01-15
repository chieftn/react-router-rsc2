"use client";

import { useEffect, useRef, useState } from "react";
import { CounterElement } from "./CounterElement";

/**
 * React wrapper that demonstrates using Web Components with SSR (Declarative Shadow DOM)
 *
 * The flow:
 * 1. Server renders the DSD HTML directly (dangerouslySetInnerHTML)
 * 2. Browser parses <template shadowrootmode="open"> and creates shadow root
 * 3. React hydrates, custom element registers, connectedCallback hydrates listeners
 */
export default function WebComponentDemo() {
  const counterRef = useRef<CounterElement | null>(null);
  const [lastChange, setLastChange] = useState<number | null>(null);

  useEffect(() => {
    // Listen for change events from the web component
    const handleChange = (e: CustomEvent<{ count: number }>) => {
      setLastChange(e.detail.count);
    };

    const counter = document.querySelector("counter-element") as CounterElement;
    if (counter) {
      counterRef.current = counter;
      counter.addEventListener("change", handleChange as EventListener);
    }

    return () => {
      counter?.removeEventListener("change", handleChange as EventListener);
    };
  }, []);

  const handleReactIncrement = () => {
    counterRef.current?.increment();
  };

  // SSR HTML with Declarative Shadow DOM
  const ssrHtml = CounterElement.ssr(5);

  return (
    <div style={{ padding: "40px", fontFamily: "system-ui, sans-serif" }}>
      <h1>Web Component + Shadow DOM Demo</h1>

      <p style={{ color: "#666", marginBottom: "24px" }}>
        This demonstrates a Web Component with <strong>Declarative Shadow DOM</strong> for SSR.
        The counter is fully rendered on the server - no flash of unstyled content!
      </p>

      {/*
        This renders the web component with Declarative Shadow DOM.
        The browser parses the <template shadowrootmode> and creates the shadow root
        BEFORE JavaScript even runs!
      */}
      <div dangerouslySetInnerHTML={{ __html: ssrHtml }} />

      <div style={{ marginTop: "24px", padding: "16px", background: "#f1f5f9", borderRadius: "8px" }}>
        <h3>React Integration</h3>
        <p>React can interact with the Web Component:</p>
        <button
          onClick={handleReactIncrement}
          style={{
            padding: "8px 16px",
            background: "#4f46e5",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            marginRight: "16px"
          }}
        >
          Increment from React
        </button>
        {lastChange !== null && (
          <span>Last change event: {lastChange}</span>
        )}
      </div>

      <details style={{ marginTop: "24px" }}>
        <summary style={{ cursor: "pointer", fontWeight: "bold" }}>
          View SSR HTML
        </summary>
        <pre style={{
          background: "#1e1b4b",
          color: "#a5b4fc",
          padding: "16px",
          borderRadius: "8px",
          overflow: "auto",
          fontSize: "12px"
        }}>
          {ssrHtml}
        </pre>
      </details>

      <div style={{ marginTop: "24px", padding: "16px", background: "#fef3c7", borderRadius: "8px" }}>
        <h4 style={{ margin: "0 0 8px 0", color: "#92400e" }}>How it works:</h4>
        <ol style={{ margin: 0, paddingLeft: "20px", color: "#78350f" }}>
          <li>Server renders <code>&lt;template shadowrootmode="open"&gt;</code></li>
          <li>Browser parses HTML and creates shadow root (before JS runs!)</li>
          <li>React hydrates the page</li>
          <li><code>customElements.define()</code> upgrades the element</li>
          <li><code>connectedCallback()</code> finds existing shadow root and attaches event listeners</li>
        </ol>
      </div>
    </div>
  );
}
