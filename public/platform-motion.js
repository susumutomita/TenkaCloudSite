// Lets a heading move in once, when it is first seen. Without this script, or for a reader who
// prefers reduced motion, everything simply stands there.
(() => {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  function reflect() {
    document.documentElement.dataset.motion = preference.matches ? "reduced" : "running";
  }
  preference.addEventListener("change", reflect);
  reflect();
  if (typeof IntersectionObserver !== "function") return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue;
        target.dataset.motionSeen = "true";
        observer.unobserve(target);
      }
    },
    { threshold: 0.12 },
  );
  for (const section of document.querySelectorAll("main > .platform-section"))
    observer.observe(section);
})();
