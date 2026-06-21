import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function useScrollProgress(scrollTrackRef, { scrub = 1.6, onUpdate } = {}) {
  const progress = useRef(0);

  useLayoutEffect(() => {
    if (!scrollTrackRef.current) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: scrollTrackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub,
        onUpdate: (self) => {
          progress.current = self.progress;
          onUpdate?.(self);
        },
      });
    });

    ScrollTrigger.refresh();

    return () => ctx.revert();
  }, [scrollTrackRef, scrub, onUpdate]);

  return progress;
}
