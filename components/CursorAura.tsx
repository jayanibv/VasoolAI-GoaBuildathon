"use client";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
export default function CursorAura() {
  const x = useMotionValue(-600),
    y = useMotionValue(-600),
    opts = { stiffness: 510, damping: 36 },
    left = useSpring(x, opts),
    top = useSpring(y, opts);
  const [hot, set] = useState(false),
    [click, burst] = useState(0);
  useEffect(() => {
    if (
      !matchMedia(
        "(pointer:fine) and (min-width: 850px) and (prefers-reduced-motion:no-preference)",
      ).matches
    )
      return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      set(
        !!(e.target as Element)?.closest(
          "button,input,a,select,summary,section,.tile,.picker",
        ),
      );
    };
    const tap = () => burst((n) => n + 1);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", tap);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", tap);
    };
  }, [x, y]);
  return (
    <motion.div className="reticle" style={{ left, top }}>
      <motion.i
        animate={{
          scale: hot ? 1.55 : 1,
          borderColor: hot ? "#ffb236" : "#55dbef",
        }}
      />
      {click > 0 && (
        <motion.i
          key={click}
          initial={{ scale: 0.4, opacity: 1 }}
          animate={{ scale: 3, opacity: 0 }}
        />
      )}
    </motion.div>
  );
}
