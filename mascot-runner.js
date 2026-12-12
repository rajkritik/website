(() => {
  const BUTTON_LINES = {
    en: {
      godown: [
        "Spacious storage!",
        "Ground-level access",
        "Zero brokerage!",
        "Explore godown →"
      ],
      schedule: [
        "Come visit us!",
        "Book a quick tour",
        "Meet the owner!",
        "Let's look around!"
      ],
      enquiry: [
        "Need help? Ask us!",
        "Chat on WhatsApp",
        "Direct owner reply",
        "Happy to help!"
      ],
      default: [
        "Welcome home!",
        "Zero brokerage!",
        "Happy to help!"
      ]
    },
    hi: {
      godown: [
        "विशाल स्टोरेज जगह!",
        "ग्राउंड-लेवल आसान पहुँच",
        "शून्य दलाली (Zero Brokerage)!",
        "गोदाम देखें →"
      ],
      schedule: [
        "आकर ज़रूर देखें!",
        "विज़िट बुक करें",
        "सीधे मालिक से मिलें!",
        "आइए घर घूमकर देखें!"
      ],
      enquiry: [
        "मदद चाहिए? पूछें!",
        "व्हाट्सएप पर बात करें",
        "सीधे मालिक का जवाब",
        "हम मदद के लिए तैयार हैं!"
      ],
      default: [
        "आपका स्वागत है!",
        "शून्य दलाली!",
        "हम मदद के लिए तैयार हैं!"
      ]
    },
    bho: {
      godown: [
        "बड़हन गोदाम जगह बा!",
        "सीधा ग्राउंड-लेवल पहुँच",
        "कवनो दलाली नइखे!",
        "गोदाम देखीं →"
      ],
      schedule: [
        "आके ज़रूर देखीं!",
        "विज़िट तय करीं",
        "सीधा मालिक से मिलीं!",
        "आईं घर घूम के देखीं!"
      ],
      enquiry: [
        "मदद चाहीं? पूछीं!",
        "व्हाट्सएप पर बतियाईं",
        "सीधा मालिक के जवाब",
        "हम मदद खातिर तैयार बानी!"
      ],
      default: [
        "राउर स्वागत बा!",
        "कवनो दलाली नइखे!",
        "हम मदद खातिर तैयार बानी!"
      ]
    }
  };

  function getActiveLang() {
    const htmlLang = (document.documentElement.lang || "").toLowerCase();
    if (htmlLang.startsWith("bho") || htmlLang.startsWith("bh")) return "bho";
    if (htmlLang.startsWith("hi")) return "hi";

    // Fallback check for saved language preference or Google Translate cookie
    try {
      const saved = (
        localStorage.getItem("site_lang") ||
        localStorage.getItem("preferredLang") ||
        localStorage.getItem("language") ||
        ""
      ).toLowerCase();
      if (saved.startsWith("bho") || saved.startsWith("bh")) return "bho";
      if (saved.startsWith("hi")) return "hi";
    } catch (_) {}

    const gtMatch = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([^;]+)/);
    if (gtMatch && gtMatch[1]) {
      const gtLang = gtMatch[1].toLowerCase();
      if (gtLang.startsWith("bho") || gtLang.startsWith("bh")) return "bho";
      if (gtLang.startsWith("hi")) return "hi";
    }

    return "en";
  }

  function getLinesForCategory(category) {
    const lang = getActiveLang();
    const pack = BUTTON_LINES[lang] || BUTTON_LINES.en;
    return pack[category] || pack.default;
  }

  function isTouchOnlyDevice() {
    return (
      window.matchMedia &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches
    );
  }

  function getCurrentSeason() {
    const param = new URLSearchParams(window.location.search).get("season");
    const valid = ["winter", "spring", "summer", "monsoon", "festive"];
    if (param && valid.includes(param.toLowerCase())) {
      return param.toLowerCase();
    }
    const month = new Date().getMonth();
    if (month === 10 || month === 11 || month === 0 || month === 1) return "winter";
    if (month === 2) return "spring";
    if (month >= 3 && month <= 5) return "summer";
    if (month >= 6 && month <= 8) return "monsoon";
    return "festive";
  }

  function buildMascotSVG(season) {
    const seasonalAccessory = {
      winter: `
        <path d="M7.5 10.5C7.5 6.4 10.4 3.8 14 3.8C17.6 3.8 20.5 6.4 20.5 10.5Z" fill="#d9534f" stroke="#151513" stroke-width="1.3"/>
        <rect x="7" y="9.2" width="14" height="2.6" rx="1.3" fill="#f7f6f2" stroke="#151513" stroke-width="1.1"/>
        <circle cx="14" cy="2.6" r="2" fill="#f7f6f2" stroke="#151513" stroke-width="1.1"/>
        <path class="mascot-scarf-tail" d="M10.5 16.5L4.5 18.5L5.8 21.2L11.5 18.4Z" fill="#d9534f" stroke="#151513" stroke-width="1.1"/>
        <rect x="9.2" y="15.8" width="9.6" height="2.6" rx="1.3" fill="#d9534f" stroke="#151513" stroke-width="1.1"/>
      `,
      spring: `
        <rect x="7.3" y="8.4" width="13.4" height="2.4" rx="1.2" fill="#e84393" stroke="#151513" stroke-width="1.1"/>
        <circle cx="19.5" cy="7.5" r="1.6" fill="#fdcb6e" stroke="#151513" stroke-width="1"/>
        <circle cx="9.2" cy="14.2" r="1.2" fill="#ff7675" opacity="0.85"/>
        <circle cx="18.8" cy="14.2" r="1.2" fill="#55efc4" opacity="0.85"/>
      `,
      summer: `
        <path d="M7.8 9.2C8.2 5.8 10.8 4.2 14 4.2C17.2 4.2 19.8 5.8 20.2 9.2Z" fill="#f4af5c" stroke="#151513" stroke-width="1.2"/>
        <path d="M14 8.6H23.2C23.6 9.8 22.4 10.6 20.2 10.6H14Z" fill="#e67e22" stroke="#151513" stroke-width="1.1"/>
        <rect x="10.2" y="11" width="4.2" height="2.6" rx="0.8" fill="#151513"/>
        <rect x="15.2" y="11" width="4.2" height="2.6" rx="0.8" fill="#151513"/>
        <line x1="14.4" y1="12" x2="15.2" y2="12" stroke="#151513" stroke-width="1.2"/>
      `,
      monsoon: `
        <path d="M6.8 12C6.8 6.5 10 3.8 14 3.8C18 3.8 21.2 6.5 21.2 12V17.5H6.8Z" fill="#f1c40f" stroke="#151513" stroke-width="1.2"/>
        <path d="M19.5 16V6.5" stroke="#151513" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M14.5 6.8C14.5 4.2 17 2.5 19.5 2.5C22 2.5 24.5 4.2 24.5 6.8Z" fill="#3498db" stroke="#151513" stroke-width="1.1"/>
      `,
      festive: `
        <path d="M7.5 10C7.5 6.2 10.4 4 14 4C17.6 4 20.5 6.2 20.5 10Z" fill="#e67e22" stroke="#151513" stroke-width="1.2"/>
        <circle cx="14" cy="6.6" r="1.6" fill="#f1c40f" stroke="#151513" stroke-width="1"/>
        <circle cx="14" cy="10.6" r="0.9" fill="#d9534f"/>
      `
    }[season] || "";

    return `
      <svg class="mascot-runner-svg" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="mascot-leg-back">
          <rect x="11.5" y="20.5" width="4.4" height="5.2" rx="2.2" fill="#1e3f35" stroke="#151513" stroke-width="1.2"/>
        </g>
        <rect x="7.5" y="6" width="13" height="15.5" rx="6.5" fill="#7fb39e" stroke="#151513" stroke-width="1.4"/>
        <ellipse cx="14.6" cy="16.2" rx="3.8" ry="3.2" fill="#f7f6f2" opacity="0.9"/>
        <circle cx="9.2" cy="6.5" r="2.1" fill="#7fb39e" stroke="#151513" stroke-width="1.3"/>
        <circle cx="18.8" cy="6.5" r="2.1" fill="#7fb39e" stroke="#151513" stroke-width="1.3"/>
        <circle cx="12.2" cy="12.2" r="1.35" fill="#151513"/>
        <circle cx="16.8" cy="12.2" r="1.35" fill="#151513"/>
        <circle cx="12.6" cy="11.8" r="0.45" fill="#ffffff"/>
        <circle cx="17.2" cy="11.8" r="0.45" fill="#ffffff"/>
        <ellipse cx="10.5" cy="13.8" rx="1.2" ry="0.7" fill="#ff7675" opacity="0.75"/>
        <ellipse cx="18.3" cy="13.8" rx="1.2" ry="0.7" fill="#ff7675" opacity="0.75"/>
        <path d="M13.3 14.1Q14.5 15.3 15.7 14.1" stroke="#151513" stroke-width="1.2" stroke-linecap="round"/>
        ${seasonalAccessory}
        <g class="mascot-leg-front">
          <rect x="12.2" y="20.5" width="4.6" height="5.4" rx="2.3" fill="#f7f6f2" stroke="#151513" stroke-width="1.2"/>
        </g>
      </svg>
    `;
  }

  function getPillPoint(w, h, progress) {
    const r = Math.min(w, h) / 2;
    const straight = Math.max(0, w - 2 * r);
    const arc = Math.PI * r;
    const total = 2 * straight + 2 * arc;
    let d = ((progress % 1) + 1) % 1 * total;

    if (d <= straight) {
      return { x: r + d, y: 0, facing: "right" };
    }
    d -= straight;

    if (d <= arc) {
      const theta = -Math.PI / 2 + (d / r);
      return {
        x: w - r + r * Math.cos(theta),
        y: r + r * Math.sin(theta),
        facing: theta < 0 ? "right" : "left"
      };
    }
    d -= arc;

    if (d <= straight) {
      return { x: w - r - d, y: h, facing: "left" };
    }
    d -= straight;

    const theta = Math.PI / 2 + (d / r);
    return {
      x: r + r * Math.cos(theta),
      y: r + r * Math.sin(theta),
      facing: theta < Math.PI ? "left" : "right"
    };
  }

  function attachChatterEvents(buttonEl, anchor, speechEl, category, staggerIndex, onPauseChange) {
    let chatterTimer = null;
    let autoHideTimer = null;
    let chatterIdx = 0;

    const renderCurrentLine = () => {
      const lines = getLinesForCategory(category);
      speechEl.lang = getActiveLang();
      speechEl.textContent = lines[chatterIdx % lines.length];
    };

    const showBubble = (cycleLines = true) => {
      if (onPauseChange) onPauseChange(true);
      anchor.classList.add("is-paused");
      renderCurrentLine();

      clearInterval(chatterTimer);
      if (cycleLines) {
        chatterTimer = setInterval(() => {
          const lines = getLinesForCategory(category);
          chatterIdx = (chatterIdx + 1) % lines.length;
          renderCurrentLine();
        }, 1400);
      }
    };

    const hideBubble = () => {
      if (onPauseChange) onPauseChange(false);
      anchor.classList.remove("is-paused");
      clearInterval(chatterTimer);
      clearTimeout(autoHideTimer);
      const lines = getLinesForCategory(category);
      chatterIdx = (chatterIdx + 1) % lines.length;
    };

    // Immediately update text if the user switches language while bubble is visible
    const langObserver = new MutationObserver(() => {
      renderCurrentLine();
    });
    langObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"]
    });

    buttonEl.addEventListener("mouseenter", () => showBubble(true));
    buttonEl.addEventListener("mouseleave", hideBubble);
    buttonEl.addEventListener("focus", () => showBubble(true));
    buttonEl.addEventListener("blur", hideBubble);

    if (isTouchOnlyDevice()) {
      const PEEK_DURATION = 1800;
      const CYCLE_INTERVAL = 4500;
      const initialDelay = 400 + staggerIndex * 1200;

      const triggerAutoPeek = () => {
        if (document.hidden) return;
        showBubble(false);
        clearTimeout(autoHideTimer);
        autoHideTimer = setTimeout(hideBubble, PEEK_DURATION);
      };

      setTimeout(() => {
        triggerAutoPeek();
        setInterval(triggerAutoPeek, CYCLE_INTERVAL);
      }, initialDelay);

      buttonEl.addEventListener(
        "touchstart",
        () => {
          showBubble(false);
          clearTimeout(autoHideTimer);
          autoHideTimer = setTimeout(hideBubble, 2200);
        },
        { passive: true }
      );
    }
  }

  function attachRunnerMascot(buttonEl, direction, season, category, staggerIndex) {
    if (!buttonEl || buttonEl.dataset.mascotAttached) return;
    buttonEl.dataset.mascotAttached = "true";

    const initialLines = getLinesForCategory(category);
    const anchor = document.createElement("span");
    anchor.className = "mascot-runner-anchor";
    anchor.setAttribute("aria-hidden", "true");
    anchor.innerHTML = `
      <span class="mascot-speech notranslate" translate="no">${initialLines[0]}</span>
      <div class="mascot-runner-sprite">${buildMascotSVG(season)}</div>
    `;
    buttonEl.appendChild(anchor);

    const speechEl = anchor.querySelector(".mascot-speech");
    let progress = direction === 1 ? 0.12 : 0.62;
    let isPaused = false;
    let lastTime = performance.now();

    attachChatterEvents(buttonEl, anchor, speechEl, category, staggerIndex, (paused) => {
      isPaused = paused;
      if (!paused) lastTime = performance.now();
    });

    const speedPxPerSec = 58;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = buttonEl.offsetWidth;
      const h = buttonEl.offsetHeight;

      if (w > 0 && h > 0) {
        const r = Math.min(w, h) / 2;
        const perimeter = Math.max(1, 2 * Math.max(0, w - 2 * r) + 2 * Math.PI * r);

        if (!isPaused) {
          progress = (progress + direction * ((speedPxPerSec * dt) / perimeter)) % 1;
          const pt = getPillPoint(w, h, progress);
          anchor.style.transform = `translate3d(${pt.x.toFixed(2)}px, ${pt.y.toFixed(2)}px, 0)`;
          anchor.dataset.facing = pt.facing;
        }
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  function attachCornerHopperMascot(buttonEl, season, category, staggerIndex) {
    if (!buttonEl || buttonEl.dataset.mascotAttached) return;
    buttonEl.dataset.mascotAttached = "true";

    const initialLines = getLinesForCategory(category);
    const anchor = document.createElement("span");
    anchor.className = "mascot-runner-anchor is-hopper";
    anchor.setAttribute("aria-hidden", "true");
    anchor.innerHTML = `
      <span class="mascot-speech notranslate" translate="no">${initialLines[0]}</span>
      <div class="mascot-runner-sprite">${buildMascotSVG(season)}</div>
    `;
    buttonEl.appendChild(anchor);

    const speechEl = anchor.querySelector(".mascot-speech");
    let isPaused = false;
    let lastTime = performance.now();

    let phase = "hop";
    let dir = 1;
    let phaseElapsed = 0;

    const HOP_DURATION = 1.05;
    const TURN_DURATION = 0.28;
    const HOP_HEIGHT = 15;

    attachChatterEvents(buttonEl, anchor, speechEl, category, staggerIndex, (paused) => {
      isPaused = paused;
      if (!paused) lastTime = performance.now();
    });

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = buttonEl.offsetWidth;
      const h = buttonEl.offsetHeight;

      if (w > 0 && h > 0) {
        const cornerInset = Math.min(20, Math.max(14, h * 0.42));
        const leftX = cornerInset;
        const rightX = Math.max(leftX + 12, w - cornerInset);

        if (!isPaused) {
          phaseElapsed += dt;

          if (phase === "hop" && phaseElapsed >= HOP_DURATION) {
            phase = "turn";
            phaseElapsed = 0;
          } else if (phase === "turn" && phaseElapsed >= TURN_DURATION) {
            dir = -dir;
            phase = "hop";
            phaseElapsed = 0;
          }
        }

        let x = dir === 1 ? leftX : rightX;
        let y = 0;
        let airborne = false;

        if (phase === "hop") {
          const t = Math.min(1, phaseElapsed / HOP_DURATION);
          const startX = dir === 1 ? leftX : rightX;
          const endX = dir === 1 ? rightX : leftX;
          x = startX + (endX - startX) * t;

          const bounce = Math.abs(Math.sin(t * Math.PI * 2));
          y = -bounce * HOP_HEIGHT;
          airborne = bounce > 0.12;
          anchor.dataset.facing = dir === 1 ? "right" : "left";
        } else {
          const turnT = Math.min(1, phaseElapsed / TURN_DURATION);
          x = dir === 1 ? rightX : leftX;
          y = 0;
          anchor.dataset.facing = turnT > 0.45 ? (dir === 1 ? "left" : "right") : (dir === 1 ? "right" : "left");
        }

        anchor.classList.toggle("is-airborne", airborne && !isPaused);
        anchor.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const season = getCurrentSeason();
    const godownBtn = document.querySelector('.hero-actions a[href="godown.html"]');
    const scheduleBtn = document.querySelector('.scroll-cue[href="#contact"]');
    const enquiryBtn = document.querySelector('.wa-float');

    attachRunnerMascot(godownBtn, 1, season, "godown", 0);
    attachRunnerMascot(scheduleBtn, -1, season, "schedule", 1);
    attachCornerHopperMascot(enquiryBtn, season, "enquiry", 2);
  });
})();