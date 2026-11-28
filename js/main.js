/* ================================================================
   MAIN — landing flow, reveals, countdown, marquee, scroll cue
   ================================================================ */
(function () {
  "use strict";

  /* ---------- Countdown target (single source of truth) ---------- */
  window.WEDDING_DATE = new Date(2027, 0, 3, 12, 30, 0); // 3 January 2027, 12:30 PM local time

  const body = document.body;
  const landing = document.getElementById("landing");
  const main = document.getElementById("main");
  const enterBtn = document.getElementById("enterBtn");
  const monoBadge = document.getElementById("monoBadge");
  const scrollCue = document.getElementById("scrollCue");
  const adminNote = document.getElementById("adminNote");
  const backgroundMusic = document.getElementById("backgroundMusic");
  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = musicToggle ? musicToggle.querySelector(".music-label") : null;

  function updateMusicControl(isPlaying) {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
    if (musicLabel) musicLabel.textContent = isPlaying ? "Pause music" : "Play music";
  }

  async function startBackgroundMusic() {
    if (!backgroundMusic) return;
    try {
      backgroundMusic.volume = 0.35;
      await backgroundMusic.play();
      updateMusicControl(true);
    } catch (err) {
      // Some browsers/device settings may block playback; the visible button can retry.
      updateMusicControl(false);
    }
  }

  if (musicToggle && backgroundMusic) {
    musicToggle.addEventListener("click", async () => {
      if (backgroundMusic.paused) await startBackgroundMusic();
      else {
        backgroundMusic.pause();
        updateMusicControl(false);
      }
    });
    backgroundMusic.addEventListener("play", () => updateMusicControl(true));
    backgroundMusic.addEventListener("pause", () => updateMusicControl(false));
    backgroundMusic.addEventListener("ended", () => updateMusicControl(false));
  }

  /* ---------- Landing enter ---------- */
  let entered = false;
  function enterSite() {
    if (entered) return;
    entered = true;
    landing.classList.add("leave");
    main.classList.add("open");
    body.classList.remove("locked");
    monoBadge.classList.add("show");
    scrollCue.classList.add("show");
    adminNote.classList.add("show");
    // Starting here uses the visitor's click on "Open Invitation" as the required gesture.
    startBackgroundMusic();
    setTimeout(() => { landing.style.display = "none"; }, 1100);
  }
  if (enterBtn) enterBtn.addEventListener("click", enterSite);

  // Deep-link / returning visit: allow skipping the landing with #open
  if (window.location.hash === "#open") enterSite();

  /* ---------- Scroll reveals ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Hide scroll cue after scrolling ---------- */
  let cueHidden = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!cueHidden && window.scrollY > 120) {
        cueHidden = true;
        scrollCue.classList.remove("show");
      }
    },
    { passive: true }
  );

  /* ---------- Countdown ---------- */
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMins = document.getElementById("cdMins");
  const cdSecs = document.getElementById("cdSecs");
  const cdNote = document.getElementById("countdownNote");

  function pad(n) { return String(n).padStart(2, "0"); }

  function tick() {
    const now = new Date();
    let diff = window.WEDDING_DATE - now;
    if (diff <= 0) {
      cdDays.textContent = "0";
      cdHours.textContent = "00";
      cdMins.textContent = "00";
      cdSecs.textContent = "00";
      if (cdNote) cdNote.textContent = "we are married — thank you for your love";
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    cdDays.textContent = d;
    cdHours.textContent = pad(h);
    cdMins.textContent = pad(m);
    cdSecs.textContent = pad(s);
  }
  if (cdDays) {
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Admin stub: explains where photo tools went ---------- */
  if (adminNote) {
    adminNote.addEventListener("click", () => {
      window.showToast(
        "Admin photo tools from the reference site are archived — replace photos directly in assets/images/ (see README)."
      );
    });
  }
})();
