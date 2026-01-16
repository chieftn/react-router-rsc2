import { useRef, useEffect } from "react";
import { PortalBridge } from './PortalBridge';
import { ChatResponseInner } from "./ChatResponseInner";

// Register ChatResponseInner with the portal bridge (direct)
PortalBridge.register("ChatResponseInner", ChatResponseInner);

// Register HeavyChart with lazy loading - only loads when first used!
PortalBridge.registerLazy("ChatResponseHeavy", () => import("./ChatResponseLazy"));

// Raw HTML with web component that auto-mounts React!
// Child content inside web components serves as DSD-style fallback skeleton
export const responseHtml = `
  <div style="border: 3px dashed #f59e0b; padding: 16px; border-radius: 8px; background: #fffbeb;">
    <div style="background: #f59e0b; color: white; padding: 8px 16px; border-radius: 6px; display: inline-block; margin-bottom: 12px; font-weight: bold;">
      🥬 VANILLA HTML (via ref)
    </div>
    <p style="color: #92400e; margin: 0 0 12px 0;">
      This web component emits an event, React listens and portals in:
    </p>
    <react-portal-wrapper
      label="🧩 Event-Driven Portal"
      component="ChatResponseInner"
    >
      <!-- DSD Fallback: shows until React takes over -->
      <div style="padding: 8px; color: #666; font-style: italic;">⏳ Loading...</div>
    </react-portal-wrapper>
    <react-portal-wrapper
      label="🧩 Lazy Loaded Chart"
      component="ChatResponseHeavy"
    >
      <!-- DSD Fallback: skeleton that matches the chart layout -->
      <div style="padding: 16px; background: #1e293b; border-radius: 8px;">
        <div style="height: 14px; background: #334155; border-radius: 4px; margin-bottom: 12px; width: 60%;"></div>
        <div style="display: flex; align-items: flex-end; gap: 4px; height: 100px;">
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 60%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 80%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 45%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 90%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 70%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 55%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 85%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 40%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 75%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 65%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 50%; opacity: 0.5;"></div>
          <div style="flex: 1; background: linear-gradient(to top, #1e40af, #3730a3); border-radius: 2px 2px 0 0; height: 95%; opacity: 0.5;"></div>
        </div>
        <div style="text-align: center; color: #64748b; margin-top: 8px; font-size: 12px;">📊 Loading chart...</div>
      </div>
    </react-portal-wrapper>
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