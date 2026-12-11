(() => {
  if (typeof window.pannellum === "undefined" || typeof window.pannellum.viewer !== "function") {
    return;
  }

  // Do not gate the full-screen tour.html viewer
  if (document.getElementById("panorama")) {
    return;
  }

  const MAX_ACTIVE_CARDS = 2;
  const nativeViewer = window.pannellum.viewer.bind(window.pannellum);

  // Registry of logical 360° cards (each card may hold 1 or 2 synced Pannellum instances)
  const cardRegistry = new Map();
  const activeQueue = []; // Ordered oldest -> newest active card containers

  function findCardContainer(targetEl) {
    return (
      targetEl.closest(
        ".work-card__media, .unit-card__visual, .hero-pano-frame, .floor-hero__visual, [data-pano-card]"
      ) || targetEl.parentElement
    );
  }

  function removeCover(card) {
    card.container.classList.remove("is-lazy360-resting");
    if (card.coverEl && card.coverEl.parentNode) {
      card.coverEl.remove();
    }
    card.coverEl = null;
  }

  function mountCover(card) {
    if (card.coverEl) return;

    card.container.classList.add("is-lazy360-resting");
    if (getComputedStyle(card.container).position === "static") {
      card.container.style.position = "relative";
    }

    const cover = document.createElement("div");
    cover.className = "lazy360-cover";
    cover.setAttribute("role", "button");
    cover.setAttribute("tabindex", "0");
    cover.setAttribute("aria-label", "Tap to preview 360° interactive view");
    cover.innerHTML = `
      <span class="lazy360-pill">
        <svg class="lazy360-pill__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10"></circle>
          <ellipse cx="12" cy="12" rx="10" ry="4"></ellipse>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
        </svg>
        <span>Tap to Preview 360°</span>
      </span>
      <span class="lazy360-hint">Interactive room view</span>
    `;

    const handleActivate = (e) => {
      e.preventDefault();
      e.stopPropagation();
      activateCard(card);
    };

    cover.addEventListener("click", handleActivate);
    cover.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        handleActivate(e);
      }
    });

    card.container.appendChild(cover);
    card.coverEl = cover;
  }

  function deactivateCard(card) {
    if (!card.isActive) return;

    card.specs.forEach((spec) => {
      if (spec.instance && typeof spec.instance.destroy === "function") {
        try {
          spec.instance.destroy();
        } catch (_) {}
      }
      spec.instance = null;
      if (spec.targetEl) {
        spec.targetEl.innerHTML = "";
      }
    });

    card.isActive = false;
    const idx = activeQueue.indexOf(card);
    if (idx !== -1) activeQueue.splice(idx, 1);

    mountCover(card);
  }

  function activateCard(card) {
    if (card.isActive) {
      // Move to most-recently-used position
      const idx = activeQueue.indexOf(card);
      if (idx !== -1) {
        activeQueue.splice(idx, 1);
        activeQueue.push(card);
      }
      return;
    }

    // Enforce max 2 active cards: deactivate the oldest active card if activating a 3rd
    while (activeQueue.length >= MAX_ACTIVE_CARDS) {
      const oldestCard = activeQueue.shift();
      if (oldestCard) {
        deactivateCard(oldestCard);
      }
    }

    if (card.coverEl) {
      card.coverEl.classList.add("is-loading");
    }

    // Initialize every Pannellum stage belonging to this card (sharp + live-synced blur)
    card.specs.forEach((spec) => {
      const configClone = Object.assign({}, spec.config);
      spec.instance = nativeViewer(spec.targetEl, configClone);
    });

    // Re-bind any registered sync listeners once both stages exist
    card.syncCallbacks.forEach((fn) => {
      try {
        fn(card.specs.map((s) => s.instance));
      } catch (_) {}
    });

    card.isActive = true;
    activeQueue.push(card);

    // Remove frosted cover cleanly after WebGL canvas mounts
    requestAnimationFrame(() => {
      removeCover(card);
    });
  }

  // Create a lightweight proxy so existing scripts can safely attach .on() / .getYaw() / .getPitch() / .getHfov()
  function createViewerProxy(spec, card) {
    const queuedListeners = [];

    // Register a callback to re-attach listeners whenever this card activates
    card.syncCallbacks.push(() => {
      if (!spec.instance) return;
      queuedListeners.forEach(({ event, handler }) => {
        spec.instance.on(event, handler);
      });
    });

    return new Proxy(
      {},
      {
        get(_, prop) {
          if (spec.instance && typeof spec.instance[prop] === "function") {
            return spec.instance[prop].bind(spec.instance);
          }
          if (prop === "on") {
            return (event, handler) => {
              queuedListeners.push({ event, handler });
              if (spec.instance) {
                spec.instance.on(event, handler);
              }
            };
          }
          if (prop === "off") {
            return (event, handler) => {
              if (spec.instance && typeof spec.instance.off === "function") {
                spec.instance.off(event, handler);
              }
            };
          }
          if (prop === "destroy") {
            return () => deactivateCard(card);
          }
          if (prop === "getYaw") return () => (spec.instance ? spec.instance.getYaw() : spec.config.yaw || 0);
          if (prop === "getPitch") return () => (spec.instance ? spec.instance.getPitch() : spec.config.pitch || 0);
          if (prop === "getHfov") return () => (spec.instance ? spec.instance.getHfov() : spec.config.hfov || 100);
          return () => {};
        }
      }
    );
  }

  // Intercept pannellum.viewer() calls across all pages
  window.pannellum.viewer = function (containerOrId, config) {
    const targetEl =
      typeof containerOrId === "string" ? document.getElementById(containerOrId) : containerOrId;

    if (!targetEl) {
      return nativeViewer(containerOrId, config);
    }

    const cardContainer = findCardContainer(targetEl);
    let card = cardRegistry.get(cardContainer);

    if (!card) {
      card = {
        index: cardRegistry.size,
        container: cardContainer,
        specs: [],
        syncCallbacks: [],
        isActive: false,
        coverEl: null
      };
      cardRegistry.set(cardContainer, card);
    }

    const spec = {
      targetEl,
      config: Object.assign({}, config),
      instance: null
    };
    card.specs.push(spec);

    // Card #0 (the first card on the page) loads immediately; all others wait behind frosted glass
    if (card.index === 0) {
      spec.instance = nativeViewer(targetEl, config);
      if (!card.isActive) {
        card.isActive = true;
        activeQueue.push(card);
      }
      return spec.instance;
    }

    mountCover(card);
    return createViewerProxy(spec, card);
  };
})();