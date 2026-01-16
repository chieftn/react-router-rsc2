import { useRef, useEffect } from "react";
import { ReactWrapper } from "./ReactWrapper";

// Raw HTML with web component that auto-mounts React!
export const responseHtml = `
  <div style="border: 3px dashed #f59e0b; padding: 16px; border-radius: 8px; background: #fffbeb;">
    <div style="background: #f59e0b; color: white; padding: 8px 16px; border-radius: 6px; display: inline-block; margin-bottom: 12px; font-weight: bold;">
      🥬 VANILLA HTML (via ref)
    </div>
    <p style="color: #92400e; margin: 0 0 12px 0;">
      This web component auto-mounts its React component:
    </p>
    <react-portal-wrapper
      label="🧩 Self-Mounting Web Component"
      component="ChatResponse"
    ></react-portal-wrapper>
  </div>
`;

interface ChatResponseProps {
  response?: {
    html: string;
  };
}

// The actual content component that gets rendered inside the web component
const ChatResponseContent: React.FC<ChatResponseProps> = ({ response }) => {
  return (
    <div style={{ padding: "8px", background: "#fff", borderRadius: "4px" }}>
      <p style={{ margin: 0, color: "#333" }}>
        ✅ ChatResponse mounted via ReactWrapper!
      </p>
      {response?.html && (
        <div
          style={{ marginTop: "8px" }}
          dangerouslySetInnerHTML={{ __html: response.html }}
        />
      )}
    </div>
  );
};

// Register ChatResponseContent with the web component
ReactWrapper.register("ChatResponse", ChatResponseContent);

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