(() => {
  const STORAGE_KEY = "kp_seasonal_effects_enabled";
  const SEASON_OVERRIDE_KEY = "kp_seasonal_override";

  const SEASON_CONFIG = {
    winter: {
      label: "Winter",
      icon: "❄",
      desktopCount: 38,
      mobileCount: 20
    },
    spring: {
      label: "Spring",
      icon: "🌸",
      desktopCount: 30,
      mobileCount: 16
    },
    summer: {
      label: "Summer",
      icon: "☀",
      desktopCount: 28,
      mobileCount: 15
    },
    monsoon: {
      label: "Monsoon",
      icon: "🌧",
      desktopCount: 44,
      mobileCount: 24
    },
    festive: {
      label: "Festive",
      icon: "✨",
      desktopCount: 32,
      mobileCount: 18
    }
  };

  function detectSeason() {
    const param = new URLSearchParams(window.location.search).get("season");
    if (param) {
      const normalized = param.toLowerCase();
      if (normalized === "auto") {
        try {
          localStorage.removeItem(SEASON_OVERRIDE_KEY);
        } catch (_) {}
      } else if (SEASON_CONFIG[normalized]) {
        try {
          localStorage.setItem(SEASON_OVERRIDE_KEY, normalized);
        } catch (_) {}
        return normalized;
      }
    }

    try {
      const savedSeason = localStorage.getItem(SEASON_OVERRIDE_KEY);
      if (savedSeason && SEASON_CONFIG[savedSeason]) {
        return savedSeason;
      }
    } catch (_) {}

    const month = new Date().getMonth(); // 0 = Jan ... 11 = Dec
    if (month === 10 || month === 11 || month === 0 || month === 1) return "winter"; // Nov - Feb
    if (month === 2) return "spring"; // Mar
    if (month >= 3 && month <= 5) return "summer"; // Apr - Jun
    if (month >= 6 && month <= 8) return "monsoon"; // Jul - Sep
    return "festive"; // Oct
  }

  function readEnabledState() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === null ? true : saved === "true";
    } catch (_) {
      return true;
    }
  }

  function writeEnabledState(value) {
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch (_) {}
  }

  function isDarkMode() {
    if (document.getElementById("panorama")) return true; // tour.html has dark panorama backdrop
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  document.addEventListener("DOMContentLoaded", () => {
    const season = detectSeason();
    const cfg = SEASON_CONFIG[season];
    let enabled = readEnabledState();

    // Create ambient overlay canvas
    const canvas = document.createElement("canvas");
    canvas.id = "seasonalCanvas";
    canvas.setAttribute("aria-hidden", "true");
    if (!enabled) canvas.classList.add("is-off");
    document.body.appendChild(canvas);

    // Create visitor ON/OFF toggle pill
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "season-toggle-pill notranslate";
    toggleBtn.setAttribute("translate", "no");

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let animId = null;

    const syncState = (nextEnabled, persist = false) => {
      enabled = Boolean(nextEnabled);
      if (persist) {
        writeEnabledState(enabled);
      }

      toggleBtn.setAttribute(
        "aria-label",
        `${cfg.label} ambient effects: ${enabled ? "On" : "Off"}. Click to toggle.`
      );
      toggleBtn.setAttribute("aria-pressed", String(enabled));
      toggleBtn.classList.toggle("is-off", !enabled);
      canvas.classList.toggle("is-off", !enabled);
      toggleBtn.innerHTML = `
        <span class="season-toggle-pill__icon" aria-hidden="true">${cfg.icon}</span>
        <span class="season-toggle-pill__label">${cfg.label}</span>
        <span class="season-toggle-pill__status">${enabled ? "ON" : "OFF"}</span>
      `;

      if (enabled && !animId) {
        animId = requestAnimationFrame(renderFrame);
      } else if (!enabled && ctx) {
        ctx.clearRect(0, 0, width, height);
      }
    };

    // Place inline inside tour.html's top-right actions bar if present; otherwise bottom-left fixed pill
    const tourActions = document.querySelector(".tour-topbar__actions");
    if (tourActions) {
      tourActions.insertBefore(toggleBtn, tourActions.firstChild);
    } else {
      document.body.appendChild(toggleBtn);
    }

    function createParticle(randomY = true) {
      const dark = isDarkMode();

      if (season === "winter") {
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -10,
          r: 1.4 + Math.random() * 2.4,
          vy: 0.35 + Math.random() * 0.65,
          vx: -0.25 + Math.random() * 0.5,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.01 + Math.random() * 0.015,
          alpha: (dark ? 0.32 : 0.45) + Math.random() * 0.28
        };
      }

      if (season === "monsoon") {
        return {
          x: Math.random() * (width + 120),
          y: randomY ? Math.random() * height : -20,
          len: 10 + Math.random() * 12,
          vy: 4.8 + Math.random() * 3.4,
          vx: -1.3 - Math.random() * 0.7,
          alpha: (dark ? 0.18 : 0.22) + Math.random() * 0.14
        };
      }

      if (season === "spring") {
        const colors = ["#f48fb1", "#ffab91", "#80cbc4", "#ffe082"];
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -12,
          r: 2.2 + Math.random() * 2.4,
          vy: 0.4 + Math.random() * 0.55,
          vx: -0.3 + Math.random() * 0.6,
          rot: Math.random() * Math.PI * 2,
          vRot: -0.03 + Math.random() * 0.06,
          swayPhase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 0.35 + Math.random() * 0.25
        };
      }

      if (season === "summer") {
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : height + 10,
          r: 1.5 + Math.random() * 2.5,
          vy: -(0.2 + Math.random() * 0.35),
          vx: -0.18 + Math.random() * 0.36,
          pulsePhase: Math.random() * Math.PI * 2,
          alpha: 0.24 + Math.random() * 0.22
        };
      }

      // Festive (October) — gentle rising golden embers
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 10,
        r: 1.4 + Math.random() * 2.1,
        vy: -(0.35 + Math.random() * 0.55),
        vx: -0.25 + Math.random() * 0.5,
        pulsePhase: Math.random() * Math.PI * 2,
        alpha: 0.32 + Math.random() * 0.3
      };
    }

    function resizeAndSeed() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? cfg.mobileCount : cfg.desktopCount;
      particles = Array.from({ length: targetCount }, () => createParticle(true));
    }

    function renderFrame() {
      if (!enabled) {
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const dark = isDarkMode();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (season === "winter") {
          p.swayPhase += p.swaySpeed;
          p.x += p.vx + Math.sin(p.swayPhase) * 0.35;
          p.y += p.vy;

          if (p.y > height + 10) Object.assign(p, createParticle(false));
          if (p.x > width + 10) p.x = -10;
          if (p.x < -10) p.x = width + 10;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = dark
            ? `rgba(242, 245, 250, ${p.alpha})`
            : `rgba(145, 175, 195, ${p.alpha})`;
          ctx.fill();
        } else if (season === "monsoon") {
          p.x += p.vx;
          p.y += p.vy;

          if (p.y > height + 20 || p.x < -30) {
            Object.assign(p, createParticle(false));
          }

          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 2.2, p.y + p.len);
          ctx.strokeStyle = dark
            ? `rgba(180, 215, 230, ${p.alpha})`
            : `rgba(60, 105, 125, ${p.alpha})`;
          ctx.lineWidth = 1.1;
          ctx.lineCap = "round";
          ctx.stroke();
        } else if (season === "spring") {
          p.swayPhase += 0.016;
          p.rot += p.vRot;
          p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
          p.y += p.vy;

          if (p.y > height + 14) Object.assign(p, createParticle(false));

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.35, p.r * 0.75, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (season === "summer") {
          p.pulsePhase += 0.025;
          p.x += p.vx;
          p.y += p.vy;

          if (p.y < -12) Object.assign(p, createParticle(false));

          const glowAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.pulsePhase));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = dark
            ? `rgba(255, 218, 140, ${glowAlpha})`
            : `rgba(218, 155, 55, ${glowAlpha})`;
          ctx.fill();
        } else {
          // Festive
          p.pulsePhase += 0.03;
          p.x += p.vx + Math.sin(p.pulsePhase * 0.7) * 0.25;
          p.y += p.vy;

          if (p.y < -12) Object.assign(p, createParticle(false));

          const emberAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.pulsePhase));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 195, 77, ${emberAlpha})`;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(renderFrame);
    }

    toggleBtn.addEventListener("click", () => {
      syncState(!enabled, true);
    });

    // Live sync across open tabs and when navigating via browser Back/Forward cache
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) {
        syncState(readEnabledState(), false);
      }
    });

    window.addEventListener("pageshow", () => {
      syncState(readEnabledState(), false);
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        syncState(readEnabledState(), false);
      }
    });

    window.addEventListener("resize", resizeAndSeed);
    resizeAndSeed();
    syncState(enabled, false);
  });
})();