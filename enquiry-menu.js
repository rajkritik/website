(() => {
  const FALLBACK_PHONE_E164 = "+919835000000";

  const ENQUIRY_I18N = {
    en: {
      trigger: "Enquiry",
      triggerTour: "Enquire",
      waTitle: "WhatsApp Chat",
      waSub: "Instant message",
      callTitle: "Local Phone Call"
    },
    hi: {
      trigger: "संपर्क करें",
      triggerTour: "संपर्क करें",
      waTitle: "व्हाट्सएप चैट",
      waSub: "तुरंत संदेश भेजें",
      callTitle: "सीधी फोन कॉल"
    },
    bho: {
      trigger: "संपर्क करीं",
      triggerTour: "संपर्क करीं",
      waTitle: "व्हाट्सएप चैट",
      waSub: "तुरंत मैसेज भेजीं",
      callTitle: "सीधा फोन कॉल"
    }
  };

  function getActiveLang() {
    const htmlLang = (document.documentElement.lang || "").toLowerCase();
    if (htmlLang.startsWith("bho") || htmlLang.startsWith("bh")) return "bho";
    if (htmlLang.startsWith("hi")) return "hi";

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

  function extractContactFromWaLink(href) {
    let digits = "";
    let waUrl = href || "";

    try {
      const url = new URL(href, window.location.origin);
      if (url.hostname.includes("wa.me")) {
        digits = url.pathname.replace(/\D/g, "");
      } else if (url.searchParams.get("phone")) {
        digits = url.searchParams.get("phone").replace(/\D/g, "");
      }
    } catch (_) {
      digits = (href || "").replace(/\D/g, "");
    }

    if (!digits) {
      digits = FALLBACK_PHONE_E164.replace(/\D/g, "");
      waUrl = `https://wa.me/${digits}`;
    }

    let telHref = `tel:+${digits}`;
    let displayNumber = `+${digits}`;

    if (digits.length === 12 && digits.startsWith("91")) {
      const local10 = digits.slice(2);
      telHref = `tel:+91${local10}`;
      displayNumber = `+91 ${local10.slice(0, 5)} ${local10.slice(5)}`;
    } else if (digits.length === 10) {
      telHref = `tel:+91${digits}`;
      displayNumber = `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
    }

    return { waUrl, telHref, displayNumber };
  }

  function findEnquiryTrigger() {
    // 1. Standard pages floating button
    const floatBtn = document.querySelector(".wa-float");
    if (floatBtn) return { el: floatBtn, isTopbar: false };

    // 2. tour.html top-right Enquire button inside .tour-topbar__actions
    const topbarLinks = document.querySelectorAll(".tour-topbar__actions a, .tour-topbar__actions button");
    for (const item of topbarLinks) {
      const href = item.getAttribute("href") || "";
      const text = (item.textContent || "").trim().toLowerCase();
      if (href.includes("wa.me") || text.includes("enquir")) {
        return { el: item, isTopbar: true };
      }
    }

    return null;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const found = findEnquiryTrigger();
    if (!found || found.el.closest(".enquiry-widget")) return;

    const { el: enquiryBtn, isTopbar } = found;
    const originalHref = enquiryBtn.getAttribute("href") || "";
    const { waUrl, telHref, displayNumber } = extractContactFromWaLink(originalHref);

    const widget = document.createElement("div");
    widget.className = isTopbar
      ? "enquiry-widget enquiry-widget--topbar notranslate"
      : "enquiry-widget notranslate";
    widget.setAttribute("translate", "no");
    enquiryBtn.parentNode.insertBefore(widget, enquiryBtn);

    const menuId = isTopbar ? "tourEnquiryOptionsMenu" : "enquiryOptionsMenu";
    const optionsMenu = document.createElement("div");
    optionsMenu.className = "enquiry-options";
    optionsMenu.id = menuId;
    optionsMenu.setAttribute("role", "menu");
    optionsMenu.innerHTML = `
      <a class="enquiry-option enquiry-option--wa" href="${waUrl}" target="_blank" rel="noopener noreferrer" role="menuitem">
        <span class="enquiry-option__icon" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
          </svg>
        </span>
        <span class="enquiry-option__text">
          <span class="enquiry-option__title" data-enquiry-wa-title>WhatsApp Chat</span>
          <span class="enquiry-option__sub" data-enquiry-wa-sub>Instant message</span>
        </span>
      </a>
      <a class="enquiry-option enquiry-option--call" href="${telHref}" role="menuitem">
        <span class="enquiry-option__icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
          </svg>
        </span>
        <span class="enquiry-option__text">
          <span class="enquiry-option__title" data-enquiry-call-title>Local Phone Call</span>
          <span class="enquiry-option__sub notranslate" translate="no">${displayNumber}</span>
        </span>
      </a>
    `;

    // Wrap the trigger's text in a clean span without disturbing any attached mascot node
    const labelSpan = document.createElement("span");
    labelSpan.className = "enquiry-trigger__label";

    Array.from(enquiryBtn.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const cleaned = node.textContent.trim();
        if (cleaned) labelSpan.textContent = cleaned;
        node.remove();
      } else if (
        node.nodeType === Node.ELEMENT_NODE &&
        !node.classList.contains("mascot-runner-anchor") &&
        !node.classList.contains("enquiry-chevron")
      ) {
        // Unwrap any Google Translate <font> wrapper around the original text
        const cleaned = node.textContent.trim();
        if (cleaned) labelSpan.textContent = cleaned;
        node.remove();
      }
    });

    enquiryBtn.insertBefore(labelSpan, enquiryBtn.firstChild);

    // Chevron points up for bottom-right button, down for top-right tour.html button
    const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chevron.setAttribute("class", "enquiry-chevron");
    chevron.setAttribute("viewBox", "0 0 24 24");
    chevron.setAttribute("fill", "none");
    chevron.setAttribute("stroke", "currentColor");
    chevron.setAttribute("stroke-width", "2.4");
    chevron.setAttribute("stroke-linecap", "round");
    chevron.setAttribute("stroke-linejoin", "round");
    chevron.setAttribute("aria-hidden", "true");
    chevron.innerHTML = isTopbar
      ? `<polyline points="6 9 12 15 18 9"></polyline>`
      : `<polyline points="18 15 12 9 6 15"></polyline>`;

    enquiryBtn.classList.add("enquiry-trigger", "notranslate");
    enquiryBtn.setAttribute("translate", "no");
    enquiryBtn.appendChild(chevron);
    enquiryBtn.setAttribute("role", "button");
    enquiryBtn.setAttribute("aria-expanded", "false");
    enquiryBtn.setAttribute("aria-controls", menuId);
    enquiryBtn.removeAttribute("target");

    if (isTopbar) {
      widget.appendChild(enquiryBtn);
      widget.appendChild(optionsMenu);
    } else {
      widget.appendChild(optionsMenu);
      widget.appendChild(enquiryBtn);
    }

    const waTitleEl = optionsMenu.querySelector("[data-enquiry-wa-title]");
    const waSubEl = optionsMenu.querySelector("[data-enquiry-wa-sub]");
    const callTitleEl = optionsMenu.querySelector("[data-enquiry-call-title]");

    const syncLanguage = () => {
      const lang = getActiveLang();
      const dict = ENQUIRY_I18N[lang] || ENQUIRY_I18N.en;
      widget.lang = lang;
      labelSpan.textContent = isTopbar ? dict.triggerTour : dict.trigger;
      if (waTitleEl) waTitleEl.textContent = dict.waTitle;
      if (waSubEl) waSubEl.textContent = dict.waSub;
      if (callTitleEl) callTitleEl.textContent = dict.callTitle;
    };

    syncLanguage();

    const langObserver = new MutationObserver(() => {
      syncLanguage();
    });
    langObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"]
    });

    const setOpen = (open) => {
      widget.classList.toggle("is-open", open);
      enquiryBtn.setAttribute("aria-expanded", String(open));
    };

    enquiryBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      setOpen(!widget.classList.contains("is-open"));
    });

    document.addEventListener("click", (e) => {
      if (!widget.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    });
  });
})();