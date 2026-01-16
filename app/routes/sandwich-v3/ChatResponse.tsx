import { useRef, useEffect } from "react";
import { PortalBridge } from './PortalBridge';
import { ChatResponseInner } from "./ChatResponseInner";

// Chart skeleton as a React component for Suspense fallback
const ChartSkeleton = () => (
  <div style={{ padding: "16px", background: "#1e293b", borderRadius: "8px" }}>
    <div style={{ height: "14px", background: "#334155", borderRadius: "4px", marginBottom: "12px", width: "60%" }} />
    <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: "100px" }}>
      {[60, 80, 45, 90, 70, 55, 85, 40, 75, 65, 50, 95].map((h, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: `${h}%`,
            background: "linear-gradient(to top, #1e40af, #3730a3)",
            borderRadius: "2px 2px 0 0",
            opacity: 0.5,
          }}
        />
      ))}
    </div>
    <div style={{ textAlign: "center", color: "#64748b", marginTop: "8px", fontSize: "12px" }}>
      📊 Loading chart...
    </div>
  </div>
);

// Register direct component
PortalBridge.register("ChatResponseInner", ChatResponseInner);

// Register lazy component with Suspense fallback
PortalBridge.registerLazy(
  "ChatResponseHeavy",
  () => import("./ChatResponseLazy"),
  <ChartSkeleton />
);

// Simple HTML - no inline fallbacks needed, Suspense handles it!
// Props are passed as JSON in the "props" attribute!
export const responseHtml = `
  <div style="border: 3px dashed #f59e0b; padding: 16px; border-radius: 8px; background: #fffbeb;">
    <div style="background: #f59e0b; color: white; padding: 8px 16px; border-radius: 6px; display: inline-block; margin-bottom: 12px; font-weight: bold;">
      🥬 VANILLA HTML (via ref)
    </div>
    <p style="color: #92400e; margin: 0 0 12px 0;">
      Web components emit events, React portals in with Suspense:
    </p>
    <react-portal-wrapper
      label="🧩 Direct Component"
      component="ChatResponseInner"
      props='{"message": "Hello from HTML props!"}'
    ></react-portal-wrapper>
    <react-portal-wrapper
      label="🧩 Lazy + Suspense"
      component="ChatResponseHeavy"
      props='{"title": "Monthly Sales"}'
    ></react-portal-wrapper>
  </div>
`;

interface ChatResponseProps {
  response?: {
    html: string;
  };
}

// Main export - injects HTML containing the web component
export const ChatResponse: React.FC<ChatResponseProps> = ({ response }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.innerHTML = response?.html || responseHtml;
    }
  }, [response?.html]);

  return <div ref={containerRef} />;
};