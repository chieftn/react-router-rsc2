import { useState, useEffect } from "react";

/**
 * HeavyChart - A simulated "heavy" component that would normally
 * include a charting library like Chart.js, Recharts, etc.
 */

interface ChatResponseLazyProps {
  title?: string;
}

// Simulate some heavy computation on mount
function useHeavyComputation() {
  const [data, setData] = useState<number[]>([]);

  useEffect(() => {
    // Simulate generating chart data
    const points = Array.from({ length: 12 }, () => Math.floor(Math.random() * 100));
    setData(points);
  }, []);

  return data;
}

export default function ChatResponseLazy({ title = "Chart Data" }: ChatResponseLazyProps) {
  const data = useHeavyComputation();
  const maxValue = Math.max(...data, 1);

  return (
    <div style={{ padding: "16px", background: "#1e293b", borderRadius: "8px", color: "white" }}>
      <h3 style={{ margin: "0 0 12px 0", fontSize: "14px", fontWeight: "bold" }}>
        📊 {title} (Lazy Loaded!)
      </h3>

      <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: "100px" }}>
        {data.map((value, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: `${(value / maxValue) * 100}%`,
              background: `linear-gradient(to top, #3b82f6, #8b5cf6)`,
              borderRadius: "2px 2px 0 0",
              transition: "height 0.3s ease",
              minHeight: "4px",
            }}
            title={`Value: ${value}`}
          />
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px", fontSize: "10px", color: "#94a3b8" }}>
        <span>Jan</span>
        <span>Feb</span>
        <span>Mar</span>
        <span>Apr</span>
        <span>May</span>
        <span>Jun</span>
        <span>Jul</span>
        <span>Aug</span>
        <span>Sep</span>
        <span>Oct</span>
        <span>Nov</span>
        <span>Dec</span>
      </div>

      <p style={{ margin: "12px 0 0 0", fontSize: "11px", color: "#64748b" }}>
        ✨ This component was lazy loaded on demand!
      </p>
    </div>
  );
}
