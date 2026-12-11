(() => {
  const BUTTON_LINES = {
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
  };

  function isTouchOnlyDevice() {
    return (
      window.matchMedia &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches
    );
  }

  // Detect Indian / Patna season by month (or ?season=winter|spring|summer|monsoon|festive override)
  function getCurrentSeason() {
    const param = new URLSearchParams(window.location.search).get("season");
    const valid = ["winter", "spring", "summer", "monsoon", "festive"];
    if (param && valid.includes(param.toLowerCase())) {
      return param.toLowerCase();
    }
    const month = new Date().getMonth(); // 0 = Jan ... 11 = Dec
    if (month === 10 || month === 11 || month === 0 || month === 1) return "winter"; // Nov - Feb
    if (month === 2) return "spring"; // Mar (Holi / Spring)
    if (month >= 3 && month <= 5) return "summer"; // Apr - Jun
    if (month >= 6 && month <= 8) return "monsoon"; // Jul - Sep
    return "festive"; // Oct (Autumn / Festive)
  }

  // Cute round mascot SVG with seasonal outfit & props
  function buildMascotSVG(season) {
    const seasonalAccessory = {
      winter: `
        <!-- Cozy Knit Beanie & Pom-Pom -->
        <path d="M7.5 10.5C7.5 6.4 10.4 3.8 14 3.8C17.6 3.8 20.5 6.4 20.5 10.5Z" fill="#d9534f" stroke="#151513" stroke-width="1.3"/>
        <rect x="7" y="9.2" width="14" height="2.6" rx="1.3" fill="#f7f6f2" stroke="#151513" stroke-width="1.1"/>
        <circle cx="14" cy="2.6" r="2" fill="#f7f6f2" stroke="#151513" stroke-width="1.1"/>
        <!-- Flowing Winter Scarf -->
        <path class="mascot-scarf-tail" d="M10.5 16.5L4.5 18.5L5.8 21.2L11.5 18.4Z" fill="#d9534f" stroke="#151513" stroke-width="1.1"/>
        <rect x="9.2" y="15.8" width="9.6" height="2.6" rx="1.3" fill="#d9534f" stroke="#151513" stroke-width="1.1"/>
      `,
      spring: `
        <!-- Festive Headband & Gulal Color Dots -->
        <rect x="7.3" y="8.4" width="13.4" height="2.4" rx="1.2" fill="#e84393" stroke="#151513" stroke-width="1.1"/>
        <circle cx="19.5" cy="7.5" r="1.6" fill="#fdcb6e" stroke="#151513" stroke-width="1"/>
        <circle cx="9.2" cy="14.2" r="1.2" fill="#ff7675" opacity="0.85"/>
        <circle cx="18.8" cy="14.2" r="1.2" fill="#55efc4" opacity="0.85"/>
      `,
      summer: `
        <!-- Sun Visor & Cool Sunglasses -->
        <path d="M7.8 9.2C8.2 5.8 10.8 4.2 14 4.2C17.2 4.2 19.8 5.8 20.2 9.2Z" fill="#f4af5c" stroke="#151513" stroke-width="1.2"/>
        <path d="M14 8.6H23.2C23.6 9.8 22.4 10.6 20.2 10.6H14Z" fill="#e67e22" stroke="#151513" stroke-width="1.1"/>
        <rect x="10.2" y="11" width="4.2" height="2.6" rx="0.8" fill="#151513"/>
        <rect x="15.2" y="11" width="4.2" height="2.6" rx="0.8" fill="#151513"/>
        <line x1="14.4" y1="12" x2="15.2" y2="12" stroke="#151513" stroke-width="1.2"/>
      `,
      monsoon: `
        <!-- Yellow Raincoat Hood & Mini Umbrella -->
        <path d="M6.8 12C6.8 6.5 10 3.8 14 3.8C18 3.8 21.2 6.5 21.2 12V17.5H6.8Z" fill="#f1c40f" stroke="#151513" stroke-width="1.2"/>
        <path d="M19.5 16V6.5" stroke="#151513" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M14.5 6.8C14.5 4.2 17 2.5 19.5 2.5C22 2.5 24.5 4.2 24.5 6.8Z" fill="#3498db" stroke="#151513" stroke-width="1.1"/>
      `,
      festive: `
        <!-- Festive Turban / Crown & Warm Glow -->
        <path d="M7.5 10C7.5 6.2 10.4 4 14 4C17.6 4 20.5 6.2 20.5 10Z" fill="#e67e22" stroke="#151513" stroke-width="1.2"/>
        <circle cx="14" cy="6.6" r="1.6" fill="#f1c40f" stroke="#151513" stroke-width="1"/>
        <circle cx="14" cy="10.6" r="0.9" fill="#d9534f"/>
      `
    }[season] || "";

    return `
      <svg class="mascot-runner-svg" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Back Running Foot -->
        <g class="mascot-leg-back">
          <rect x="11.5" y="20.5" width="4.4" height="5.2" rx="2.2" fill="#1e3f35" stroke="#151513" stroke-width="1.2"/>
        </g>

        <!-- Cute Rounded Mascot Body -->
        <rect x="7.5" y="6" width="13" height="15.5" rx="6.5" fill="#7fb39e" stroke="#151513" stroke-width="1.4"/>

        <!-- Belly Patch -->
        <ellipse cx="14.6" cy="16.2" rx="3.8" ry="3.2" fill="#f7f6f2" opacity="0.9"/>

        <!-- Cute Little Ears -->
        <circle cx="9.2" cy="6.5" r="2.1" fill="#7fb39e" stroke="#151513" stroke-width="1.3"/>
        <circle cx="18.8" cy="6.5" r="2.1" fill="#7fb39e" stroke="#151513" stroke-width="1.3"/>

        <!-- Expressive Eyes & Rosy Cheeks -->
        <circle cx="12.2" cy="12.2" r="1.35" fill="#151513"/>
        <circle cx="16.8" cy="12.2" r="1.35" fill="#151513"/>
        <circle cx="12.6" cy="11.8" r="0.45" fill="#ffffff"/>
        <circle cx="17.2" cy="11.8" r="0.45" fill="#ffffff"/>
        <ellipse cx="10.5" cy="13.8" rx="1.2" ry="0.7" fill="#ff7675" opacity="0.75"/>
        <ellipse cx="18.3" cy="13.8" rx="1.2" ry="0.7" fill="#ff7675" opacity="0.75"/>

        <!-- Cute Smile / Chatter Mouth -->
        <path d="M13.3 14.1Q14.5 15.3 15.7 14.1" stroke="#151513" stroke-width="1.2" stroke-linecap="round"/>

        <!-- Seasonal Outfit Overlay -->
        ${seasonalAccessory}

        <!-- Front Running Foot -->
        <g class="mascot-leg-front">
          <rect x="12.2" y="20.5" width="4.6" height="5.4" rx="2.3" fill="#f7f6f2" stroke="#151513" stroke-width="1.2"/>
        </g>
      </svg>
    `;
  }

  // Compute exact (x, y, facing) along a stadium / pill perimeter of width W and height H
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

  function attachChatterEvents(buttonEl, anchor, speechEl, lines, staggerIndex, onPauseChange) {
    let chatterTimer = null;
    let autoHideTimer = null;
    let autoLoopTimer = null;
    let chatterIdx = 0;

    const showBubble = (cycleLines = true) => {
      if (onPauseChange) onPauseChange(true);
      anchor.classList.add("is-paused");
      speechEl.textContent = lines[chatterIdx];

      clearInterval(chatterTimer);
      if (cycleLines) {
        chatterTimer = setInterval(() => {
          chatterIdx = (chatterIdx + 1) % lines.length;
          speechEl.textContent = lines[chatterIdx];
        }, 1400);
      }
    };

    const hideBubble = () => {
      if (onPauseChange) onPauseChange(false);
      anchor.classList.remove("is-paused");
      clearInterval(chatterTimer);
      clearTimeout(autoHideTimer);
      chatterIdx = (chatterIdx + 1) % lines.length;
    };

    // Desktop hover & keyboard focus
    buttonEl.addEventListener("mouseenter", () => showBubble(true));
    buttonEl.addEventListener("mouseleave", hideBubble);
    buttonEl.addEventListener("focus", () => showBubble(true));
    buttonEl.addEventListener("blur", hideBubble);

    // Mobile & touch devices: fast staggered pop-ups + touchstart peek
    if (isTouchOnlyDevice()) {
      const PEEK_DURATION = 1800; // stays visible for 1.8s
      const CYCLE_INTERVAL = 4500; // repeats every 4.5s
      const initialDelay = 400 + staggerIndex * 1200; // starts at 0.4s, 1.6s, and 2.8s

      const triggerAutoPeek = () => {
        if (document.hidden) return;
        showBubble(false);
        clearTimeout(autoHideTimer);
        autoHideTimer = setTimeout(hideBubble, PEEK_DURATION);
      };

      setTimeout(() => {
        triggerAutoPeek();
        autoLoopTimer = setInterval(triggerAutoPeek, CYCLE_INTERVAL);
      }, initialDelay);

      // Also respond immediately if visitor presses/holds on the button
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

  // Border-running mascot (clockwise +1 or counter-clockwise -1)
  function attachRunnerMascot(buttonEl, direction, season, lines, staggerIndex) {
    if (!buttonEl || buttonEl.dataset.mascotAttached) return;
    buttonEl.dataset.mascotAttached = "true";

    const lineSet = lines || BUTTON_LINES.default;
    const anchor = document.createElement("span");
    anchor.className = "mascot-runner-anchor";
    anchor.setAttribute("aria-hidden", "true");
    anchor.innerHTML = `
      <span class="mascot-speech">${lineSet[0]}</span>
      <div class="mascot-runner-sprite">${buildMascotSVG(season)}</div>
    `;
    buttonEl.appendChild(anchor);

    const speechEl = anchor.querySelector(".mascot-speech");
    let progress = direction === 1 ? 0.12 : 0.62;
    let isPaused = false;
    let lastTime = performance.now();

    attachChatterEvents(buttonEl, anchor, speechEl, lineSet, staggerIndex, (paused) => {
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
        } else {
          // Perch cleanly on the top-center border while speaking so button text is unobstructed
          anchor.style.transform = `translate3d(${(w * 0.5).toFixed(2)}px, 0px, 0)`;
        }
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  // Corner-to-corner hopper on Enquiry button
  function attachCornerHopperMascot(buttonEl, season, lines, staggerIndex) {
    if (!buttonEl || buttonEl.dataset.mascotAttached) return;
    buttonEl.dataset.mascotAttached = "true";

    const lineSet = lines || BUTTON_LINES.enquiry;
    const anchor = document.createElement("span");
    anchor.className = "mascot-runner-anchor is-hopper";
    anchor.setAttribute("aria-hidden", "true");
    anchor.innerHTML = `
      <span class="mascot-speech">${lineSet[0]}</span>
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

    attachChatterEvents(buttonEl, anchor, speechEl, lineSet, staggerIndex, (paused) => {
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

    attachRunnerMascot(godownBtn, 1, season, BUTTON_LINES.godown, 0);
    attachRunnerMascot(scheduleBtn, -1, season, BUTTON_LINES.schedule, 1);
    attachCornerHopperMascot(enquiryBtn, season, BUTTON_LINES.enquiry, 2);
  });
})();