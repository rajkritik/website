(() => {
  const root = document.documentElement;
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgress");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const themeToggles = [
    document.getElementById("themeToggle"),
    document.getElementById("themeToggleMobile")
  ].filter(Boolean);

  // 1. Theme Persistence & Toggle (Default to Dark Mode on First Visit)
  const savedTheme = localStorage.getItem("theme");
  const initialTheme = savedTheme || "dark";
  root.setAttribute("data-theme", initialTheme);

  const toggleTheme = () => {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
  };

  themeToggles.forEach((btn) => btn.addEventListener("click", toggleTheme));

  themeToggles.forEach((btn) => btn.addEventListener("click", toggleTheme));

  // 2. Mobile Navigation Drawer
  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      mobileNav.classList.remove("is-open");
      mobileNav.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
    };

    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        closeMenu();
      } else {
        menuToggle.setAttribute("aria-expanded", "true");
        mobileNav.classList.add("is-open");
        mobileNav.setAttribute("aria-hidden", "false");
        document.body.classList.add("is-locked");
      }
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileNav.classList.contains("is-open")) {
        closeMenu();
      }
    });
  }

  // 3. Header Scroll State, Progress Bar & Subtle Parallax
  const parallaxItems = document.querySelectorAll("[data-parallax]");

  const handleScroll = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 24);
    }

    if (progressBar && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
      progressBar.style.width = `${pct}%`;
    }

    if (window.innerWidth > 900 && parallaxItems.length) {
      parallaxItems.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0;
        el.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
      });
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // 4. Scroll Reveal Observer
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 5. Active Navigation Link Highlighting
  const sections = document.querySelectorAll("section[data-section]");
  const navLinks = document.querySelectorAll(".nav-link[data-nav]");

  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.dataset.section;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.dataset.nav === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  // 6. Sticky Scrollytelling Highlights
  const scrollySteps = document.querySelectorAll(".scrolly-step[data-step]");
  const stagePanels = document.querySelectorAll(".stage-panel[data-panel]");

  const activateStep = (stepIndex) => {
    scrollySteps.forEach((step) => {
      const isMatch = step.dataset.step === stepIndex;
      step.classList.toggle("is-active", isMatch);
      step.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });

    stagePanels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.panel === stepIndex);
    });
  };

  if (scrollySteps.length && stagePanels.length) {
    scrollySteps.forEach((step) => {
      step.addEventListener("click", () => activateStep(step.dataset.step));
      step.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activateStep(step.dataset.step);
        }
      });
    });

    if ("IntersectionObserver" in window) {
      const stepObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              activateStep(entry.target.dataset.step);
            }
          });
        },
        { rootMargin: "-35% 0px -45% 0px" }
      );

      scrollySteps.forEach((step) => stepObserver.observe(step));
    }
  }

  // 7. Animated Property Metrics Counters
  const counters = document.querySelectorAll(".metric-value[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10) || 0;
          const suffix = el.dataset.suffix || "";
          const duration = 1100;
          const start = performance.now();

          const tick = (now) => {
            const elapsed = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            el.textContent = `${Math.round(target * eased)}${suffix}`;
            if (elapsed < 1) requestAnimationFrame(tick);
          };

          requestAnimationFrame(tick);
          countObserver.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach((el) => countObserver.observe(el));
  }

 // 8. Rental Inquiry Form -> Live Progress Animation & Opens WhatsApp
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const formProgress = document.getElementById("formProgress");
  const formProgressFill = document.getElementById("formProgressFill");
  const formProgressText = document.getElementById("formProgressText");
  const formProgressCount = document.getElementById("formProgressCount");

  if (contactForm) {
    const requiredFields = [
      contactForm.querySelector('[name="name"]'),
      contactForm.querySelector('[name="phone"]'),
      contactForm.querySelector('[name="space"]'),
      contactForm.querySelector('[name="tenantType"]')
    ].filter(Boolean);
    const notesField = contactForm.querySelector('[name="message"]');

    const updateFormProgress = () => {
      if (!formProgress || !formProgressFill || !formProgressText) return;

      const filledCount = requiredFields.filter((el) => el.value.trim() !== "").length;
      const hasNotes = notesField && notesField.value.trim() !== "";
      const total = requiredFields.length;
      const pct = Math.round((filledCount / total) * 100);

      formProgressFill.style.width = `${pct}%`;
      if (formProgressCount) {
        formProgressCount.textContent = `${filledCount}/${total}`;
      }

      if (filledCount === 0 && !hasNotes) {
        formProgress.dataset.state = "idle";
        formProgressText.textContent = "Fill out the details above to schedule your visit.";
      } else if (filledCount < total) {
        formProgress.dataset.state = "filling";
        const remaining = total - filledCount;
        formProgressText.textContent = `Filling in progress — ${remaining} required ${remaining === 1 ? "field" : "fields"} left...`;
      } else {
        formProgress.dataset.state = "complete";
        formProgressText.textContent = "Complete! Ready to send your visit request on WhatsApp.";
      }
    };

    [...requiredFields, notesField].filter(Boolean).forEach((field) => {
      field.addEventListener("input", updateFormProgress);
      field.addEventListener("change", updateFormProgress);
    });

    updateFormProgress();

    if (formStatus) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const formData = new FormData(contactForm);
        const name = (formData.get("name") || "").toString().trim();
        const phone = (formData.get("phone") || "").toString().trim();
        const space = (formData.get("space") || "").toString().trim();
        const tenantType = (formData.get("tenantType") || "").toString().trim();
        const notes = (formData.get("message") || "").toString().trim();

        const lines = [
          `Hi Kunal Prasad, I'd like to enquire about a rental space:`,
          `• Name: ${name}`,
          `• Phone: ${phone}`,
          `• Space: ${space}`,
          `• Looking for: ${tenantType}`
        ];
        if (notes) lines.push(`• Notes: ${notes}`);

        const waUrl = `https://wa.me/919835160611?text=${encodeURIComponent(lines.join("\n"))}`;
        formStatus.textContent = "Opening WhatsApp with your inquiry...";
        window.open(waUrl, "_blank", "noopener,noreferrer");
        contactForm.reset();
        updateFormProgress();
      });
    }
  }

  // 9. Sync Live Availability Badges & Populate Available-Only Dropdown from availability.js
  if (window.PROPERTY_AVAILABILITY) {
    document.querySelectorAll("[data-availability]").forEach((el) => {
      const key = el.dataset.availability;
      const entry = window.PROPERTY_AVAILABILITY[key];
      if (!entry) return;

      el.dataset.status = entry.status;
      const labelEl = el.querySelector(".status-pill__text");
      if (labelEl) {
        labelEl.textContent = entry.label;
      } else {
        el.textContent = entry.label;
      }
    });

    const spaceSelect = document.getElementById("spaceSelect");
    if (spaceSelect) {
      const unitKeys = [
        "first-room-a",
        "first-room-b",
        "first-1bhk",
        "second-room-a",
        "second-room-b",
        "second-1bhk",
        "godown"
      ];

      spaceSelect.innerHTML = `<option value="" disabled selected>Select space / floor...</option>`;

      let availableCount = 0;
      unitKeys.forEach((key) => {
        const entry = window.PROPERTY_AVAILABILITY[key];
        if (entry && entry.status === "available" && entry.optionLabel) {
          const opt = document.createElement("option");
          opt.value = entry.optionLabel;
          opt.textContent = entry.optionLabel;
          spaceSelect.appendChild(opt);
          availableCount++;
        }
      });

      if (availableCount === 0) {
        const opt = document.createElement("option");
        opt.value = "General / Future Availability";
        opt.textContent = "All units currently occupied — Join waitlist";
        spaceSelect.appendChild(opt);
      }
    }
  }

  // 10. Compact Edge-Glowing "Sign in" Button -> Replaces With "Hi, Name" + Sign Out Menu
  (() => {
    if (window.location.pathname.endsWith("tour.html")) return;

    const GOOGLE_CLIENT_ID = "330611980295-dcem7stg9hs87efag836miqk4rd1c0go.apps.googleusercontent.com";
    const USER_STORAGE_KEY = "kp_google_user";
    let gisInitialized = false;

    const GOOGLE_G_SVG = `
      <svg class="google-ai-btn__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
        <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
      </svg>
    `;

    const decodeJwtPayload = (token) => {
      try {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const json = decodeURIComponent(
          atob(base64)
            .split("")
            .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
            .join("")
        );
        return JSON.parse(json);
      } catch (e) {
        return null;
      }
    };

    const ensureGisLoaded = () => {
      if (window.google && google.accounts && google.accounts.id) {
        if (!gisInitialized) {
          google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleCredentialResponse,
            auto_select: false,
            ux_mode: "popup"
          });
          gisInitialized = true;
        }
        document.querySelectorAll(".google-gis-overlay").forEach(renderOfficialOverlay);
        return;
      }

      if (document.querySelector('script[src="https://accounts.google.com/gsi/client"]')) return;

      const gisScript = document.createElement("script");
      gisScript.src = "https://accounts.google.com/gsi/client";
      gisScript.async = true;
      gisScript.defer = true;
      gisScript.onload = () => {
        if (window.google && google.accounts && google.accounts.id) {
          google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleCredentialResponse,
            auto_select: false,
            ux_mode: "popup"
          });
          gisInitialized = true;
          document.querySelectorAll(".google-gis-overlay").forEach(renderOfficialOverlay);
        }
      };
      document.head.appendChild(gisScript);
    };

    const renderOfficialOverlay = (overlay) => {
      if (!overlay || !window.google || !google.accounts || !google.accounts.id) return;
      overlay.innerHTML = "";
      google.accounts.id.renderButton(overlay, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "signin",
        shape: "pill",
        width: 140
      });
    };

    const closeAllAccountMenus = () => {
      document.querySelectorAll(".google-account-menu.is-open").forEach((menu) => {
        menu.classList.remove("is-open");
      });
      document.querySelectorAll(".google-user-greeting[aria-expanded='true']").forEach((btn) => {
        btn.setAttribute("aria-expanded", "false");
      });
    };

    const signOutUser = () => {
      localStorage.removeItem(USER_STORAGE_KEY);
      if (window.google && google.accounts && google.accounts.id) {
        google.accounts.id.disableAutoSelect();
      }
      refreshAllSlots();
      ensureGisLoaded();
    };

    const buildGoogleSlotContent = (slot) => {
      slot.innerHTML = "";
      const saved = JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || "null");

      if (saved && saved.name) {
        // Signed-in state: "Hi, Name" pill with dropdown Sign out option
        slot.classList.add("is-signed-in");
        const firstName = saved.name.trim().split(/\s+/)[0];

        const pillBtn = document.createElement("button");
        pillBtn.type = "button";
        pillBtn.className = "google-user-greeting";
        pillBtn.setAttribute("aria-haspopup", "true");
        pillBtn.setAttribute("aria-expanded", "false");
        pillBtn.setAttribute("aria-label", `Signed in as ${saved.name}. Click for account options`);
        pillBtn.innerHTML = `
          ${saved.picture ? `<img src="${saved.picture}" alt="" class="google-ai-btn__avatar" referrerpolicy="no-referrer" />` : ""}
          <span>Hi, ${firstName}</span>
          <svg class="google-user-caret" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        `;

        const menu = document.createElement("div");
        menu.className = "google-account-menu";
        menu.setAttribute("role", "menu");
        menu.innerHTML = `
          <div class="google-account-menu__info">
            <span class="google-account-menu__name">${saved.name}</span>
            ${saved.email ? `<span class="google-account-menu__email">${saved.email}</span>` : ""}
          </div>
          <button type="button" class="google-account-menu__signout" role="menuitem">Sign out</button>
        `;

        pillBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = !menu.classList.contains("is-open");
          closeAllAccountMenus();
          if (willOpen) {
            menu.classList.add("is-open");
            pillBtn.setAttribute("aria-expanded", "true");
          }
        });

        menu.querySelector(".google-account-menu__signout").addEventListener("click", (e) => {
          e.stopPropagation();
          signOutUser();
        });

        slot.appendChild(pillBtn);
        slot.appendChild(menu);
        return;
      }

      // Signed-out state: compact edge-glowing "Sign in" button
      slot.classList.remove("is-signed-in");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "google-ai-btn";
      btn.setAttribute("aria-label", "Sign in");
      btn.innerHTML = `${GOOGLE_G_SVG}<span>Sign in</span>`;

      const overlay = document.createElement("div");
      overlay.className = "google-gis-overlay";
      overlay.setAttribute("aria-hidden", "true");

      slot.appendChild(btn);
      slot.appendChild(overlay);
      renderOfficialOverlay(overlay);
    };

    const refreshAllSlots = () => {
      document.querySelectorAll(".google-auth-slot").forEach((slot) => {
        buildGoogleSlotContent(slot);
      });
    };

    const mountGoogleButtons = () => {
      const desktopNav = document.querySelector(".nav");
      const desktopThemeBtn = document.getElementById("themeToggle");
      if (desktopNav && !desktopNav.querySelector(".google-auth-slot")) {
        const slot = document.createElement("div");
        slot.className = "google-auth-slot";
        buildGoogleSlotContent(slot);
        if (desktopThemeBtn) {
          desktopNav.insertBefore(slot, desktopThemeBtn);
        } else {
          desktopNav.appendChild(slot);
        }
      }

      const mobileActions = document.querySelector(".header-mobile-actions");
      if (mobileActions && !mobileActions.querySelector(".google-auth-slot")) {
        const mobileSlot = document.createElement("div");
        mobileSlot.className = "google-auth-slot";
        buildGoogleSlotContent(mobileSlot);
        mobileActions.insertBefore(mobileSlot, mobileActions.firstChild);
      }
    };

    const handleCredentialResponse = async (response) => {
      const decoded = decodeJwtPayload(response.credential);
      if (decoded && decoded.name) {
        localStorage.setItem(
          USER_STORAGE_KEY,
          JSON.stringify({
            name: decoded.name,
            email: decoded.email || "",
            picture: decoded.picture || ""
          })
        );
        refreshAllSlots();
      }

      try {
        const res = await fetch("/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            credential: response.credential,
            pageUrl: window.location.href
          })
        });
        const data = await res.json();
        if (data.ok && data.user) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
          refreshAllSlots();
        }
      } catch (err) {
        console.error("Google Sign-In backend request error:", err);
      }
    };

    document.addEventListener("click", closeAllAccountMenus);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllAccountMenus();
    });

    mountGoogleButtons();

    const existingUser = JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || "null");
    if (!existingUser || !existingUser.name) {
      ensureGisLoaded();
    }
  })();

  // 11. Homepage Interactive 360° Cards (Clean Fullscreen Square-Cut Button Only)
  (() => {
    const cards = document.querySelectorAll(".work-card");
    if (!cards.length || typeof pannellum === "undefined") return;

    const SPACE_PANOS = [
      {
        match: ["garden", "tour.html"],
        panorama: "images/tour/garden.jpg",
        sceneId: "garden",
        yaw: 0,
        pitch: -2
      },
      {
        match: ["ground floor", "ground-floor.html"],
        panorama: "images/tour/ground.jpg",
        sceneId: "ground",
        yaw: 0,
        pitch: -2
      },
      {
        match: ["1st floor", "first-floor.html"],
        panorama: "images/tour/first-floor.jpg",
        sceneId: "first",
        yaw: 0,
        pitch: -2
      },
      {
        match: ["second floor", "2nd floor", "second-floor.html"],
        panorama: "images/tour/second-floor.jpg",
        sceneId: "second",
        yaw: 0,
        pitch: -2
      },
      {
        match: ["third floor", "3rd floor", "third-floor.html"],
        panorama: "images/tour/third.jpg",
        sceneId: "third",
        yaw: 0,
        pitch: -2
      },
      {
        match: ["terrace", "terrace.html"],
        panorama: "images/tour/terrace.jpg",
        sceneId: "terrace",
        yaw: 0,
        pitch: -2
      }
    ];

    const FULLSCREEN_SVG = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 9V5a1 1 0 0 1 1-1h4" />
        <path d="M20 9V5a1 1 0 0 0-1-1h-4" />
        <path d="M4 15v4a1 1 0 0 0 1 1h4" />
        <path d="M20 15v4a1 1 0 0 1-1 1h-4" />
      </svg>
    `;

    cards.forEach((card, idx) => {
      const media = card.querySelector(".work-card__media");
      if (!media) return;

      const href = (card.getAttribute("href") || "").toLowerCase();
      const titleText = (card.querySelector("h3")?.textContent || "").toLowerCase();

      const config = SPACE_PANOS.find((item) =>
        item.match.some((key) => href.includes(key) || titleText.includes(key))
      );
      if (!config) return;

      const shape = media.querySelector(".media-shape");
      if (shape) shape.remove();

      const panoId = `card-pano-${config.sceneId}-${idx}`;
      const panoDiv = document.createElement("div");
      panoDiv.id = panoId;
      panoDiv.className = "card-pano-wrap";
      media.appendChild(panoDiv);

      // Disable Pannellum's built-in +/- and sprite buttons
      const fallbackSrc = encodeURI("images/tour/to be updated.jpg");
      const targetSrc = encodeURI(config.panorama);

      const mountCardPano = (src) => {
        const viewer = pannellum.viewer(panoId, {
          type: "equirectangular",
          panorama: src,
          autoLoad: true,
          showControls: false,
          compass: false,
          mouseZoom: false,
          draggable: true,
          yaw: config.yaw,
          pitch: config.pitch,
          hfov: 100
        });

        viewer.on("error", () => {
          if (src !== fallbackSrc) {
            viewer.destroy();
            mountCardPano(fallbackSrc);
          }
        });
      };

      const probe = new Image();
      probe.onload = () => mountCardPano(targetSrc);
      probe.onerror = () => mountCardPano(fallbackSrc);
      probe.src = targetSrc;

      // Add custom frosted fullscreen square-corner button
      const fsBtn = document.createElement("button");
      fsBtn.type = "button";
      fsBtn.className = "card-pano-fs-btn";
      fsBtn.setAttribute("aria-label", `Open ${card.querySelector("h3")?.textContent || "space"} in 360° fullscreen tour`);
      fsBtn.title = "Open 360° Fullscreen Tour";
      fsBtn.innerHTML = FULLSCREEN_SVG;
      media.appendChild(fsBtn);

      fsBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.location.href = `tour.html?scene=${encodeURIComponent(config.sceneId)}`;
      });

      // Distinguish drag-to-pan from a regular click on the card
      let startX = 0;
      let startY = 0;
      let wasDragged = false;

      panoDiv.addEventListener("pointerdown", (e) => {
        startX = e.clientX;
        startY = e.clientY;
        wasDragged = false;
      });

      panoDiv.addEventListener("pointermove", (e) => {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
          wasDragged = true;
        }
      });

      panoDiv.addEventListener(
        "click",
        (e) => {
          if (wasDragged) {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        true
      );
    });
  })();

  // 12. Automatic Whole-Site Multilingual Engine (English, Hindi, Bhojpuri/Magahi)
  (() => {
    const LANG_KEY = "kp_lang";
    const SUPPORTED = ["en", "hi", "bho"];
    const BADGE_LABELS = {
      en: "EN",
      hi: "हिन्दी",
      bho: "भोजपुरी/मगही"
    };

    // Protect brand name & key codes from awkward literal translation
    const markNoTranslate = () => {
      document.querySelectorAll(".brand-name, .lang-modal-card, .lang-toggle-btn, .google-auth-slot, #tourLangBtn").forEach((el) => {
        el.classList.add("notranslate");
        el.setAttribute("translate", "no");
      });

      // Keep "1BHK", "CCTV", "800007", "WhatsApp", "Google Maps" crisp inside text nodes
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      const targets = [];
      let node;
      while ((node = walker.nextNode())) {
        if (!node.parentElement) continue;
        if (node.parentElement.closest("script, style, .notranslate, [translate='no']")) continue;
        if (/\b(Kunal Prasad|1BHK|CCTV|800007|WhatsApp|Google Maps)\b/.test(node.nodeValue)) {
          targets.push(node);
        }
      }

      targets.forEach((textNode) => {
        const frag = document.createDocumentFragment();
        const parts = textNode.nodeValue.split(/\b(Kunal Prasad|1BHK|CCTV|800007|WhatsApp|Google Maps)\b/g);
        parts.forEach((part) => {
          if (!part) return;
          if (/^(Kunal Prasad|1BHK|CCTV|800007|WhatsApp|Google Maps)$/.test(part)) {
            const span = document.createElement("span");
            span.className = "notranslate";
            span.setAttribute("translate", "no");
            span.textContent = part;
            frag.appendChild(span);
          } else {
            frag.appendChild(document.createTextNode(part));
          }
        });
        textNode.parentNode.replaceChild(frag, textNode);
      });
    };

    const setGoogTransCookie = (lang) => {
      const value = lang === "en" ? "/en/en" : `/en/${lang}`;
      document.cookie = `googtrans=${value}; path=/`;
      const host = window.location.hostname;
      if (host && host !== "localhost" && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
        document.cookie = `googtrans=${value}; domain=.${host}; path=/`;
        document.cookie = `googtrans=${value}; domain=${host}; path=/`;
      }
    };

    const triggerGoogleCombo = (lang, attempts = 0) => {
      const combo = document.querySelector(".goog-te-combo");
      if (combo) {
        if (combo.value !== lang) {
          combo.value = lang;
          combo.dispatchEvent(new Event("change"));
        }
        return;
      }
      if (attempts < 35) {
        setTimeout(() => triggerGoogleCombo(lang, attempts + 1), 150);
      }
    };

    const ensureTranslateScript = () => {
      if (!document.getElementById("google_translate_element")) {
        const holder = document.createElement("div");
        holder.id = "google_translate_element";
        holder.style.display = "none";
        document.body.appendChild(holder);
      }

      if (window.__kpTranslateLoaded) return;
      window.__kpTranslateLoaded = true;

      window.googleTranslateElementInit = () => {
        if (!window.google || !google.translate) return;
        new google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages: "en,hi,bho",
            autoDisplay: false
          },
          "google_translate_element"
        );
        const active = localStorage.getItem(LANG_KEY) || "en";
        if (active !== "en") {
          triggerGoogleCombo(active);
        }
      };

      const s = document.createElement("script");
      s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      s.async = true;
      document.head.appendChild(s);
    };

    const setupTourObserver = () => {
      if (!window.location.pathname.endsWith("tour.html") || window.__kpTourObserver) return;
      const targets = [
        document.getElementById("sceneTitle"),
        document.getElementById("sceneLevel"),
        document.getElementById("panorama")
      ].filter(Boolean);

      if (!targets.length) return;

      let debounceTimer = null;
      window.__kpTourObserver = new MutationObserver(() => {
        const activeLang = localStorage.getItem(LANG_KEY) || "en";
        if (activeLang === "en") return;
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          markNoTranslate();
          triggerGoogleCombo(activeLang);
        }, 180);
      });

      targets.forEach((target) => {
        window.__kpTourObserver.observe(target, {
          childList: true,
          characterData: true,
          subtree: true
        });
      });
    };

    const applyLanguage = (lang, reloadForEnglish = false) => {
      const code = SUPPORTED.includes(lang) ? lang : "en";
      const prev = localStorage.getItem(LANG_KEY);
      localStorage.setItem(LANG_KEY, code);
      document.documentElement.setAttribute("lang", code);

      document.querySelectorAll(".lang-toggle-btn__text").forEach((el) => {
        el.textContent = BADGE_LABELS[code];
      });

      setGoogTransCookie(code);

      if (code === "en") {
        if (reloadForEnglish && prev && prev !== "en") {
          window.location.reload();
        }
        return;
      }

      markNoTranslate();
      ensureTranslateScript();
      setupTourObserver();
      triggerGoogleCombo(code);
    };

    const openLanguagePopup = () => {
      let backdrop = document.getElementById("langModalBackdrop");
      if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.id = "langModalBackdrop";
        backdrop.className = "lang-modal-backdrop notranslate";
        backdrop.setAttribute("translate", "no");
        backdrop.setAttribute("role", "dialog");
        backdrop.setAttribute("aria-modal", "true");
        backdrop.setAttribute("aria-labelledby", "langModalTitle");
        backdrop.innerHTML = `
          <div class="lang-modal-card">
            <p class="lang-modal-eyebrow">Kunal Prasad</p>
            <h2 class="lang-modal-title" id="langModalTitle">Choose your language</h2>
            <p class="lang-modal-sub">अपनी भाषा चुनें · अपन भाषा चुनीं</p>
            <div class="lang-options">
              <button type="button" class="lang-option-btn" data-choose-lang="en">
                <span class="lang-option-btn__main">
                  <span class="lang-option-btn__native" style="font-family: 'Plus Jakarta Sans', sans-serif;">English</span>
                  <span class="lang-option-btn__hint">Continue in English</span>
                </span>
                <span class="lang-option-btn__arrow">→</span>
              </button>
              <button type="button" class="lang-option-btn" data-choose-lang="hi">
                <span class="lang-option-btn__main">
                  <span class="lang-option-btn__native" style="font-family: 'Noto Sans Devanagari', sans-serif;">हिन्दी (Hindi)</span>
                  <span class="lang-option-btn__hint">हिन्दी में आगे बढ़ें</span>
                </span>
                <span class="lang-option-btn__arrow">→</span>
              </button>
              <button type="button" class="lang-option-btn" data-choose-lang="bho">
                <span class="lang-option-btn__main">
                  <span class="lang-option-btn__native" style="font-family: 'Hind', sans-serif;">भोजपुरी / मगही</span>
                  <span class="lang-option-btn__hint">अपन भाषा में देखीं</span>
                </span>
                <span class="lang-option-btn__arrow">→</span>
              </button>
            </div>
          </div>
        `;
        document.body.appendChild(backdrop);

        backdrop.querySelectorAll("[data-choose-lang]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const chosen = btn.getAttribute("data-choose-lang");
            backdrop.classList.remove("is-open");
            applyLanguage(chosen, true);
          });
        });

        backdrop.addEventListener("click", (e) => {
          if (e.target === backdrop) {
            if (!localStorage.getItem(LANG_KEY)) applyLanguage("en", false);
            backdrop.classList.remove("is-open");
          }
        });
      }

      const current = localStorage.getItem(LANG_KEY) || "en";
      backdrop.querySelectorAll("[data-choose-lang]").forEach((btn) => {
        btn.classList.toggle("is-selected", btn.getAttribute("data-choose-lang") === current);
      });

      requestAnimationFrame(() => backdrop.classList.add("is-open"));
    };

    const mountLangSwitchers = () => {
      const makeBtn = () => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lang-toggle-btn notranslate";
        btn.setAttribute("translate", "no");
        btn.setAttribute("aria-label", "Change language");
        btn.title = "Change language (English / हिन्दी / भोजपुरी-मगही)";
        btn.innerHTML = `<span aria-hidden="true">अ/A</span><span class="lang-toggle-btn__text">EN</span>`;
        btn.addEventListener("click", openLanguagePopup);
        return btn;
      };

      const desktopNav = document.querySelector(".nav");
      const themeToggle = document.getElementById("themeToggle");
      if (desktopNav && !desktopNav.querySelector(".lang-toggle-btn")) {
        desktopNav.insertBefore(makeBtn(), themeToggle || null);
      }

      const mobileActions = document.querySelector(".header-mobile-actions");
      const mobileTheme = document.getElementById("themeToggleMobile");
      if (mobileActions && !mobileActions.querySelector(".lang-toggle-btn")) {
        mobileActions.insertBefore(makeBtn(), mobileTheme || null);
      }

      const tourLangBtn = document.getElementById("tourLangBtn");
      if (tourLangBtn) {
        tourLangBtn.addEventListener("click", openLanguagePopup);
      }
    };

    mountLangSwitchers();

    const savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang && SUPPORTED.includes(savedLang)) {
      applyLanguage(savedLang, false);
    } else {
      setTimeout(openLanguagePopup, 350);
    }
  })();
})();
