import { useCallback, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import SkeletonWorld from "./SkeletonWorld";
import useScrollProgress from "./hooks/useScrollProgress";
import "./App.css";

export default function App() {
  const scrollTrackRef = useRef(null);
  const heroRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const hintRef = useRef(null);

  const handleScrollUpdate = useCallback((self) => {
    if (!heroRef.current) return;
    const fade = gsap.utils.clamp(0, 1, 1 - self.progress * 3.2);
    heroRef.current.style.opacity = String(fade);
    heroRef.current.style.transform = `translate3d(0, ${self.progress * -32}px, 0)`;
  }, []);

  const scrollProgress = useScrollProgress(scrollTrackRef, {
    scrub: 1.6,
    onUpdate: handleScrollUpdate,
  });

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(heroRef.current, { opacity: 0 });
      gsap.set(titleRef.current, { opacity: 0, y: 18, filter: "blur(8px)" });
      gsap.set(subtitleRef.current, { opacity: 0, y: 12 });
      gsap.set(hintRef.current, { opacity: 0 });

      const tl = gsap.timeline({ delay: 3.8 });
      tl.to(heroRef.current, { opacity: 1, duration: 1.2, ease: "power2.out" })
        .to(
          titleRef.current,
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 2.4, ease: "power3.out" },
          "-=0.6",
        )
        .to(
          subtitleRef.current,
          { opacity: 1, y: 0, duration: 1.8, ease: "power2.out" },
          "-=1.4",
        )
        .to(hintRef.current, { opacity: 1, duration: 1.4, ease: "power2.out" }, "-=0.8");
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="app">
      <SkeletonWorld scrollProgress={scrollProgress} />

      <header ref={heroRef} className="hero">
        <h1 ref={titleRef} className="hero-title">
          TERRATROVES
        </h1>
        <p ref={subtitleRef} className="hero-subtitle">
          DESCEND INTO THE ANCIENT TROVE
        </p>
        <div ref={hintRef} className="hero-scroll-hint">
          <span className="hero-scroll-line" />
          <span>Scroll to descend</span>
        </div>
      </header>

      <div ref={scrollTrackRef} className="scroll-track" aria-hidden="true" />
    </div>
  );
}
