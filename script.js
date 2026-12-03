/* ==========================================================================
   Wedding Invitation Interactive Script — Бобурҷон & Шодиёна
   15 December 2026, 18:00 (UTC+5), Тарабхонаи «Ситора»
   ========================================================================== */

(() => {
  "use strict";

  const WEDDING_DATE_ISO = "2026-12-15T18:00:00+05:00";
  const STORAGE_KEY = "wedding_boburjon_shodiyona_wishes_v1";

  const openingGate = document.getElementById("opening-gate");
  const openBtn = document.getElementById("open-invitation-btn");
  const floatingSoundBtn = document.getElementById("floating-sound-btn");
  const heroVideo = document.getElementById("hero-video");
  const venueVideo = document.getElementById("venue-video");
  const videoPlayBtn = document.getElementById("video-play-btn");
  const videoMuteBtn = document.getElementById("video-mute-btn");
  const videoMuteText = document.getElementById("video-mute-text");
  const videoProgressBar = document.getElementById("video-progress-bar");
  const videoProgressFill = document.getElementById("video-progress-fill");

  let soundEnabled = false;

  /* ------------------------------------------------------------------------
     1. Opening Romantic Veil Gate
     ------------------------------------------------------------------------ */
  function openInvitation() {
    openingGate.classList.add("is-open");
    document.body.classList.remove("locked");

    // Start videos cleanly after user interaction (iOS/Android friendly)
    safePlay(heroVideo);
    safePlay(venueVideo);

    // Enable gentle ambient sound from the venue video on tap if browser allows
    setSoundState(true);
  }

  function safePlay(videoEl) {
    if (!videoEl) return;
    const p = videoEl.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
  }

  if (openBtn) {
    openBtn.addEventListener("click", openInvitation);
  }

  /* ------------------------------------------------------------------------
     2. Unified Sound & Video Controls (prevents double audio playback)
     ------------------------------------------------------------------------ */
  function setSoundState(enable) {
    soundEnabled = Boolean(enable);

    // Only venueVideo carries audio so heroVideo + venueVideo never echo!
    if (heroVideo) {
      heroVideo.muted = true;
    }

    if (venueVideo) {
      venueVideo.muted = !soundEnabled;
      if (soundEnabled) {
        venueVideo.volume = 0.7;
        safePlay(venueVideo);
      }
    }

    // Update floating sound button
    if (floatingSoundBtn) {
      floatingSoundBtn.classList.toggle("is-playing", soundEnabled);
      floatingSoundBtn.setAttribute("aria-pressed", String(soundEnabled));
      const label = floatingSoundBtn.querySelector(".sound-label");
      if (label) {
        label.textContent = soundEnabled ? "Садо фаъол" : "Садо";
      }
    }

    // Update venue video sound pill
    if (videoMuteBtn) {
      const iconMuted = videoMuteBtn.querySelector(".icon-muted");
      const iconUnmuted = videoMuteBtn.querySelector(".icon-unmuted");
      if (iconMuted) iconMuted.hidden = soundEnabled;
      if (iconUnmuted) iconUnmuted.hidden = !soundEnabled;
      if (videoMuteText) {
        videoMuteText.textContent = soundEnabled ? "Бе садо" : "Бо садо";
      }
    }
  }

  if (floatingSoundBtn) {
    floatingSoundBtn.addEventListener("click", () => {
      setSoundState(!soundEnabled);
    });
  }

  if (videoMuteBtn) {
    videoMuteBtn.addEventListener("click", () => {
      setSoundState(!soundEnabled);
    });
  }

  function syncPlayPauseIcon() {
    if (!videoPlayBtn || !venueVideo) return;
    const isPaused = venueVideo.paused;
    const iconPause = videoPlayBtn.querySelector(".icon-pause");
    const iconPlay = videoPlayBtn.querySelector(".icon-play");
    if (iconPause) iconPause.hidden = isPaused;
    if (iconPlay) iconPlay.hidden = !isPaused;
  }

  if (videoPlayBtn && venueVideo) {
    videoPlayBtn.addEventListener("click", () => {
      if (venueVideo.paused) {
        safePlay(venueVideo);
      } else {
        venueVideo.pause();
      }
      syncPlayPauseIcon();
    });

    venueVideo.addEventListener("play", syncPlayPauseIcon);
    venueVideo.addEventListener("pause", syncPlayPauseIcon);

    venueVideo.addEventListener("timeupdate", () => {
      if (!venueVideo.duration || !videoProgressFill) return;
      const pct = Math.min(100, (venueVideo.currentTime / venueVideo.duration) * 100);
      videoProgressFill.style.width = `${pct}%`;
      if (videoProgressBar) {
        videoProgressBar.setAttribute("aria-valuenow", String(Math.round(pct)));
      }
    });
  }

  if (videoProgressBar && venueVideo) {
    videoProgressBar.addEventListener("click", (e) => {
      if (!venueVideo.duration) return;
      const rect = videoProgressBar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      venueVideo.currentTime = ratio * venueVideo.duration;
    });
  }

  /* ------------------------------------------------------------------------
     3. Live Countdown to 15 December 2026, 18:00 (UTC+5)
     ------------------------------------------------------------------------ */
  const targetTimestamp = new Date(WEDDING_DATE_ISO).getTime();
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");
  const countdownHeading = document.getElementById("countdown-heading");

  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = targetTimestamp - now;

    if (diff <= 0) {
      if (countdownHeading) {
        countdownHeading.textContent = "Ҷашни муборак оғоз гардид!";
      }
      if (cdDays) cdDays.textContent = "00";
      if (cdHours) cdHours.textContent = "00";
      if (cdMinutes) cdMinutes.textContent = "00";
      if (cdSeconds) cdSeconds.textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = pad2(days);
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMinutes) cdMinutes.textContent = pad2(minutes);
    if (cdSeconds) cdSeconds.textContent = pad2(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     4. Add to Calendar (.ics download — iOS & Android compatible)
     ------------------------------------------------------------------------ */
  const addCalBtn = document.getElementById("add-calendar-btn");
  if (addCalBtn) {
    addCalBtn.addEventListener("click", () => {
      // 15 Dec 2026 18:00 UTC+5 = 13:00 UTC; end 23:00 UTC+5 = 18:00 UTC
      const icsLines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Boburjon & Shodiyona//Wedding Invitation//TG",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        "UID:boburjon-shodiyona-20261215@sitora",
        "DTSTAMP:20261203T120000Z",
        "DTSTART:20261215T130000Z",
        "DTEND:20261215T180000Z",
        "SUMMARY:Ҷашни арӯсиву домодии Бобурҷон ва Шодиёна",
        "DESCRIPTION:Бо камоли эҳтиром Шуморо ба ҷашни тӯёнаи Бобурҷон ва Шодиёна дар Тарабхонаи «Ситора» даъват менамоем!",
        "LOCATION:Тарабхонаи «Ситора»",
        "END:VEVENT",
        "END:VCALENDAR"
      ];

      const blob = new Blob([icsLines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Boburjon-Shodiyona-15-Dec-2026.ics";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  /* ------------------------------------------------------------------------
     5. RSVP Form, Guest Stepper & Wishes Persistence
     ------------------------------------------------------------------------ */
  const rsvpForm = document.getElementById("rsvp-form");
  const guestNameInput = document.getElementById("guest-name");
  const guestsCountInput = document.getElementById("guests-count");
  const guestsCountGroup = document.getElementById("guests-count-group");
  const guestWishInput = document.getElementById("guest-wish");
  const stepperDec = document.getElementById("stepper-dec");
  const stepperInc = document.getElementById("stepper-inc");
  const rsvpFeedback = document.getElementById("rsvp-feedback");
  const wishesSection = document.getElementById("wishes-section");
  const wishesList = document.getElementById("wishes-list");

  if (stepperDec && stepperInc && guestsCountInput) {
    stepperDec.addEventListener("click", () => {
      const val = parseInt(guestsCountInput.value, 10) || 1;
      if (val > 1) guestsCountInput.value = String(val - 1);
    });
    stepperInc.addEventListener("click", () => {
      const val = parseInt(guestsCountInput.value, 10) || 1;
      if (val < 10) guestsCountInput.value = String(val + 1);
    });
  }

  if (rsvpForm && guestsCountGroup) {
    rsvpForm.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        const coming = radio.value === "yes" && radio.checked;
        guestsCountGroup.style.display = coming ? "flex" : "none";
      });
    });
  }

  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveWishes(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore private-mode storage restrictions
    }
  }

  function renderWishes() {
    if (!wishesSection || !wishesList) return;
    const items = loadWishes();
    if (!items.length) {
      wishesSection.hidden = true;
      return;
    }

    wishesSection.hidden = false;
    wishesList.innerHTML = "";

    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "wish-item";

      const head = document.createElement("div");
      head.className = "wish-item-head";

      const author = document.createElement("strong");
      author.className = "wish-author";
      author.textContent = item.name;

      const badge = document.createElement("span");
      badge.className = "wish-badge";
      badge.textContent = item.attendance === "yes"
        ? `Меоям (${item.guests} нафар)`
        : "Табрик фиристод";

      head.append(author, badge);
      card.appendChild(head);

      if (item.wish) {
        const text = document.createElement("p");
        text.className = "wish-text";
        text.textContent = item.wish;
        card.appendChild(text);
      }

      wishesList.appendChild(card);
    });
  }

  renderWishes();

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = guestNameInput ? guestNameInput.value.trim() : "";
      const attendanceEl = rsvpForm.querySelector('input[name="attendance"]:checked');
      const attendance = attendanceEl ? attendanceEl.value : "yes";
      const guests = guestsCountInput ? parseInt(guestsCountInput.value, 10) || 1 : 1;
      const wish = guestWishInput ? guestWishInput.value.trim() : "";

      if (!name) {
        if (rsvpFeedback) {
          rsvpFeedback.hidden = false;
          rsvpFeedback.classList.add("is-error");
          rsvpFeedback.textContent = "Лутфан ному насаби худро ворид намоед.";
        }
        if (guestNameInput) guestNameInput.focus();
        return;
      }

      const items = loadWishes();
      items.unshift({ name, attendance, guests, wish, createdAt: Date.now() });
      saveWishes(items.slice(0, 30));
      renderWishes();

      if (rsvpFeedback) {
        rsvpFeedback.hidden = false;
        rsvpFeedback.classList.remove("is-error");
        rsvpFeedback.textContent = attendance === "yes"
          ? `Ташаккури зиёд, ${name}! Мо Шуморо рӯзи 15 декабр соати 18:00 дар Тарабхонаи «Ситора» бо хурсандӣ интизорем!`
          : `Ташаккури зиёд, ${name}! Таманниёту посухи Шумо сабт гардид.`;
      }

      rsvpForm.reset();
      if (guestsCountInput) guestsCountInput.value = "1";
      if (guestsCountGroup) guestsCountGroup.style.display = "flex";
    });
  }

  /* ------------------------------------------------------------------------
     6. Share Invitation (Native Web Share API + Clipboard Fallback)
     ------------------------------------------------------------------------ */
  const shareBtn = document.getElementById("share-btn");
  const shareToast = document.getElementById("share-toast");

  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      const shareText =
        "Даъватномаи тӯёнаи Бобурҷон ва Шодиёна ✦ 15 декабри соли 2026, соати 18:00 • Тарабхонаи «Ситора». Ҳузури Шумо ба базми мо нуру файз мебахшад!";

      if (navigator.share) {
        try {
          await navigator.share({
            title: "Бобурҷон ва Шодиёна — Даъватномаи тӯёна",
            text: shareText,
            url: window.location.href
          });
          return;
        } catch {
          // User cancelled or share unavailable — fall back to clipboard
        }
      }

      try {
        await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
        if (shareToast) {
          shareToast.textContent = "Матни даъватнома нусхабардорӣ шуд!";
          setTimeout(() => { shareToast.textContent = ""; }, 3500);
        }
      } catch {
        if (shareToast) {
          shareToast.textContent = "Даъватнома барои мубодила омода аст.";
          setTimeout(() => { shareToast.textContent = ""; }, 3500);
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveal IntersectionObserver
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     8. Subtle Twinkling Starlight Canvas (inspired by "Ситора" = Star)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("starlight-canvas");
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let stars = [];

    function resizeCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(48, Math.max(22, Math.floor((width * height) / 24000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5 + 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.014 + 0.005,
        driftY: -(Math.random() * 0.14 + 0.04)
      }));
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function drawStars() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        s.phase += s.speed;
        s.y += s.driftY;
        if (s.y < -4) {
          s.y = height + 4;
          s.x = Math.random() * width;
        }
        const alpha = 0.22 + (Math.sin(s.phase) + 1) * 0.34;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 199, 146, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(drawStars);
    }

    requestAnimationFrame(drawStars);
  }
})();
