// Motion is part of this page's requested experience. Semantic HTML is never gated by it.
(() => {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const toggles = [...document.querySelectorAll("[data-motion-toggle]")];
  const videos = [...document.querySelectorAll("video[data-ambient-video]")].filter(
    (video) => video instanceof HTMLVideoElement,
  );
  const visible = new Map(videos.map((video) => [video, false]));
  const abort = new AbortController();
  const options = { signal: abort.signal };
  let userPaused = false;
  let explicitMotion = false;

  function running() {
    return !userPaused && (!preference.matches || explicitMotion) && !document.hidden;
  }
  function syncMedia() {
    for (const video of videos) {
      const panel = video.closest("[data-entry-panel]");
      const selected =
        !(panel instanceof HTMLElement) ||
        (!panel.hidden && panel.hasAttribute("data-entry-current"));
      if (!running() || !visible.get(video) || !selected) {
        video.pause();
        continue;
      }
      if (!video.getAttribute("src") && video.dataset.src) video.src = video.dataset.src;
      video.muted = true;
      const playing = video.play();
      // iOS low-power/autoplay policy can reject playback; the real screenshot poster remains.
      playing
        ?.then(() => {
          video.dataset.playback = "playing";
        })
        .catch(() => {
          video.dataset.playback = "poster";
        });
    }
  }
  function reflect() {
    const active = running();
    document.documentElement.dataset.motion = active ? "running" : "paused";
    for (const toggle of toggles) {
      if (!(toggle instanceof HTMLElement)) continue;
      toggle.hidden = false;
      const pause = toggle.querySelector("[data-motion-pause]");
      const play = toggle.querySelector("[data-motion-play]");
      if (pause instanceof HTMLElement) pause.hidden = !active;
      if (play instanceof HTMLElement) play.hidden = active;
    }
    document.dispatchEvent(new Event("tenka:motion"));
    syncMedia();
  }
  for (const toggle of toggles)
    toggle.addEventListener(
      "click",
      () => {
        if (running()) userPaused = true;
        else {
          userPaused = false;
          explicitMotion = true;
        }
        reflect();
      },
      options,
    );
  document.addEventListener("tenka:entry", syncMedia, options);
  /** @param {IntersectionObserverEntry} entry */
  function observeEntry(entry) {
    if (entry.target instanceof HTMLVideoElement) {
      visible.set(entry.target, entry.isIntersecting);
      return;
    }
    if (!(entry.target instanceof HTMLElement)) return;
    entry.target.dataset.inview = String(entry.isIntersecting);
    if (entry.isIntersecting) entry.target.dataset.motionSeen = "true";
  }
  const observer =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach(observeEntry);
            syncMedia();
          },
          { threshold: 0.12 },
        )
      : null;
  for (const video of videos) observer?.observe(video);
  for (const section of document.querySelectorAll(
    "main > .platform-section, .platform-entry-media",
  ))
    observer?.observe(section);
  if (!observer) {
    for (const video of videos) visible.set(video, Boolean(video.closest(".hero")));
  }
  preference.addEventListener(
    "change",
    () => {
      explicitMotion = false;
      reflect();
    },
    options,
  );
  document.addEventListener("visibilitychange", reflect, options);
  window.addEventListener(
    "pagehide",
    (event) => {
      videos.forEach((video) => {
        video.pause();
      });
      if (event.persisted) return;
      observer?.disconnect();
      abort.abort();
    },
    options,
  );
  window.addEventListener("pageshow", reflect, options);
  reflect();
})();
