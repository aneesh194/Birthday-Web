import { useEffect } from "react";

export default function HeartTree() {
  useEffect(() => {
    const timer = setTimeout(() => {
      const canvas = document.getElementById("loveTree");

      if (window.startLoveTree && canvas) {
        window.startLoveTree(canvas);
      } else {
        console.log("Tree not loaded");
      }
    }, 300); // delay fixes render timing

    return () => clearTimeout(timer);
  }, []);

  return (
    <canvas
      id="loveTree"
      width="1070"
      height="680"
      className="opacity-80"
    />
  );
}