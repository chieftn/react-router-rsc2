import React from "react";

export const ChatResponseInner: React.FC = () => {
    const [count, setCount] = React.useState(0);

    return (
        <div style={{ padding: "8px", background: "#fff", borderRadius: "4px" }}>
            <p style={{ margin: 0, color: "#333" }}>
                ✅ ChatResponseInner mounted via ReactWrapper!
            </p>
            <button onClick={() => setCount((prev) => prev +1)}>Increment</button>
            <div>Count: {count}</div>
        </div>
    );
};
