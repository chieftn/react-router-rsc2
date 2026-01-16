import React from "react";

interface ChatResponseInnerProps {
    message?: string;
}

export const ChatResponseInner: React.FC<ChatResponseInnerProps> = ({ message }) => {
    const [count, setCount] = React.useState(0);

    return (
        <div style={{ padding: "8px", background: "#fff", borderRadius: "4px" }}>
            <p style={{ margin: 0, color: "#333" }}>
                ✅ ChatResponseInner mounted via ReactWrapper!
            </p>
            {message && (
                <p style={{ margin: "8px 0 0 0", color: "#6366f1", fontWeight: "bold" }}>
                    💬 {message}
                </p>
            )}
            <button onClick={() => setCount((prev) => prev +1)}>Increment</button>
            <div>Count: {count}</div>
        </div>
    );
};
