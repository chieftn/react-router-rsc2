import { useRef, useEffect } from "react";
import "./ReactWrapper"; // registers the custom element
import { PortalBridge } from "./PortalBridge";
import { ChatResponseInner } from "./ChatResponseInner";

// Register ChatResponseInner with the portal bridge
PortalBridge.register("ChatResponseInner", ChatResponseInner);

// Raw HTML with web component that auto-mounts React!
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
    ></react-portal-wrapper>
    <react-portal-wrapper
      label="🧩 Event-Driven Portal"
      component="ChatResponseInner"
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