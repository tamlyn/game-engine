import { useEffect, useState } from "react";
import { useApp } from "../../engine";

export function HUD() {
  const app = useApp();
  const [state, setState] = useState(app.state);

  useEffect(() => {
    const interval = setInterval(() => {
      if (app.state !== state) setState(app.state);
    }, 100);
    return () => clearInterval(interval);
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 12,
        left: 12,
        color: "white",
        fontFamily: "monospace",
        fontSize: 14,
        pointerEvents: "none",
        userSelect: "none",
      }}
    >
      <div>State: {state}</div>
      <div style={{ opacity: 0.6, marginTop: 4 }}>
        WASD to move · Mouse to look · P to pause
      </div>
    </div>
  );
}
