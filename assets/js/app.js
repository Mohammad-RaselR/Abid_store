(function (global) {
  "use strict";

  const AbidStore = global.AbidStore;
  const THEME_KEY = "abidstore_theme";
  const { escapeHtml, formatBDT, resolveUrl } = AbidStore.utils;

  let toastTimer = null;

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    document.querySelectorAll("[data-theme-label]").forEach(function (el) {
      el.textContent = theme === "dark" ? "Light" : "Dark";
    });
  }

  function initTheme() {
    let saved = "light";
    try {
      const stored = global.localStorage.getItem(THEME_KEY);
      if (stored === "dark" || stored === "light") saved = stored;
    } catch (_) {
      // Ignore restricted storage.
    }
    applyTheme(saved);
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    try {
      global.localStorage.setItem(THEME_KEY, next);
    } catch (_) {
      // Ignore restricted storage.
    }
  }

  function injectSharedShell() {
    if (document.getElementById("abid-backdrop")) return;

    const wrapper = document.createElement("div");
    wrapper.innerHTML = [
      '<div id="abid-backdrop" class="backdrop" aria-hidden="true"></div>',

      '<aside id="abid-bag-drawer" class="drawer" role="dialog" aria-modal="true" aria-labelledby="abid-bag-title">',
      '  <div class="drawer-header">',
      '    <h2 id="abid-bag-title" class="drawer-title">Shopping Bag (<span data-bag-count>0</span>)</h2>',
      '    <button type="button" class="btn btn--icon" id="abid-close-drawer" aria-label="Close bag">✕</button>',
      "  </div>",
      '  <div id="abid-bag-body" class="drawer-body"></div>',
      '  <div id="abid-bag-footer" class="drawer-footer"></div>',
      "</aside>",

      '<div id="abid-product-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="abid-product-modal-title">',
      '  <div class="modal-panel">',
      '    <div class="modal-header">',
      '      <span id="abid-product-modal-title" class="mono" style="font-size:0.8125rem;color:var(--ink-muted);">Product Details</span>',
      '      <button type="button" class="btn btn--icon" data-close-modal="abid-product-modal" aria-label="Close product modal">✕</button>',
      "    </div>",
      '    <div id="abid-product-body" class="modal-body"></div>',
      "  </div>",
      "</div>",

      '<div id="abid-checkout-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="abid-checkout-modal-title">',
      '  <div class="modal-panel">',
      '    <div class="modal-header">',
      '      <span id="abid-checkout-modal-title" style="font-weight:600;">Order Request — ABID STORE</span>',
      '      <button type="button" class="btn btn--icon" data-close-modal="abid-checkout-modal" aria-label="Close checkout">✕</button>',
      "    </div>",
      '    <div id="abid-checkout-body" class="modal-body"></div>',
      "  </div>",
      "</div>",

      '<div id="abid-search-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="abid-search-label">',
      '  <div class="modal-panel" style="max-width:560px;">',
      '    <div class="modal-header">',
      '      <span id="abid-search-label" style="font-weight:600;font-size:0.875rem;">Quick Jump &amp; Product Search</span>',
      '      <button type="button" class="btn btn--icon" data-close-modal="abid-search-modal" aria-label="Close search">✕</button>',
      "    </div>",
      '    <div class="modal-body">',
      '      <input id="abid-command-input" type="search" class="input" style="width:100%;" placeholder="Search products, SKUs, or store pages...">',
      '      <div id="abid-command-results" class="command-results"></div>',
      "    </div>",
      "  </div>",
      "</div>",

      '<div id="abid-toast" class="toast" role="status" aria-live="polite"></div>'
    ].join("");

    while (wrapper.firstChild) {
      document.body.appendChild(wrapper.firstChild);
    }
  }

  function showBackdrop() {
    const bd = document.getElementById("abid-backdrop");
    if (bd) bd.classList.add("is-open");
    document.body.classList.add("modal-open");
  }

  function hideBackdropIfIdle() {
    const anyModal = document.querySelector(".modal.is-open");
    const drawerOpen = document.getElementById("abid-bag-drawer")?.classList.contains("is-open");
    if (!anyModal && !drawerOpen) {
      const bd = document.getElementById("abid-backdrop");
      if (bd) bd.classList.remove("is-open");
      document.body.classList.remove("modal-open");
    }
  }

  function openDrawer() {
    const drawer = document.getElementById("abid-bag-drawer");
    if (drawer) {
      drawer.classList.add("is-open");
      showBackdrop();
    }
  }

  function closeDrawer() {
    const drawer = document.getElementById("abid-bag-drawer");
    if (drawer) drawer.classList.remove("is-open");
    hideBackdropIfIdle();
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.classList.add("is-open");
      showBackdrop();
    }
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("is-open");
    hideBackdropIfIdle();
  }

  function closeAllOverlays() {
    closeDrawer();
    document.querySelectorAll(".modal.is-open").forEach(function (m) {
      m.classList.remove("is-open");
    });
    const mobileNav = document.getElementById("abid-mobile-nav");
    const mobileBtn = document.querySelector("[data-toggle-mobile-nav]");
    if (mobileNav && mobileNav.classList.contains("is-open")) {
      mobileNav.classList.remove("is-open");
      if (mobileBtn) mobileBtn.setAttribute("aria-expanded", "false");
    }
    hideBackdropIfIdle();
  }

  function showToast(message) {
    const toast = document.getElementById("abid-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function renderCommandResults(query) {
    const box = document.getElementById("abid-command-results");
    if (!box) return;
    const q = (query || "").trim().toLowerCase();

    const matchedPages = AbidStore.PAGES.filter(function (pg) {
      if (!q) return true;
      return (pg.title + " " + pg.section + " " + pg.keywords).toLowerCase().indexOf(q) !== -1;
    });

    const matchedProducts = AbidStore.PRODUCTS.filter(function (pr) {
      if (!q) return true;
      return (pr.name + " " + pr.sku + " " + pr.category).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 6);

    const rows = [];
    matchedProducts.forEach(function (pr) {
      rows.push(
        '<button type="button" class="command-item" data-cmd-product="' + escapeHtml(pr.id) + '">' +
        '  <span><strong>' + escapeHtml(pr.name) + '</strong> <span class="mono" style="font-size:0.75rem;color:var(--ink-muted);">' + escapeHtml(pr.sku) + "</span></span>" +
        '  <span class="mono" style="font-size:0.8125rem;">' + formatBDT(pr.price) + "</span>" +
        "</button>"
      );
    });

    matchedPages.forEach(function (pg) {
      rows.push(
        '<a class="command-item" href="' + escapeHtml(resolveUrl(pg.url)) + '">' +
        "  <span>" + escapeHtml(pg.title) + "</span>" +
        '  <span class="mono" style="font-size:0.75rem;color:var(--ink-muted);">' + escapeHtml(pg.section) + "</span>" +
        "</a>"
      );
    });

    box.innerHTML = rows.length
      ? rows.join("")
      : '<div style="padding:14px;text-align:center;color:var(--ink-muted);font-size:0.875rem;">No matching items or pages.</div>';
  }

  function openSearchPalette() {
    openModal("abid-search-modal");
    const input = document.getElementById("abid-command-input");
    if (input) {
      input.value = "";
      renderCommandResults("");
      setTimeout(function () { input.focus(); }, 20);
    }
  }

  function hydrateContactFields() {
    const cfg = AbidStore.CONFIG;
    document.querySelectorAll("[data-store-email]").forEach(function (el) {
      el.textContent = cfg.email;
      if (el.tagName === "A") {
        el.setAttribute("href", "mailto:" + cfg.email);
      }
    });

    document.querySelectorAll("[data-store-phone-row]").forEach(function (row) {
      if (cfg.phone && cfg.phone.trim()) {
        row.hidden = false;
        const target = row.querySelector("[data-store-phone]");
        if (target) target.textContent = cfg.phone;
      } else {
        row.hidden = true;
      }
    });

    document.querySelectorAll("[data-current-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function initContactForm() {
    const form = document.getElementById("abid-contact-form");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const statusBox = document.getElementById("contact-form-status");
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();

      if (name.length < 2 || email.indexOf("@") === -1 || message.length < 10) {
        statusBox.innerHTML = '<div class="field-error">Please enter your name, a valid email address, and a brief inquiry (at least 10 characters).</div>';
        return;
      }

      const mailto = "mailto:" + AbidStore.CONFIG.email +
        "?subject=" + encodeURIComponent("[ABID STORE Inquiry] " + (subject || "Store Support")) +
        "&body=" + encodeURIComponent("From: " + name + " (" + email + ")\n\n" + message);

      statusBox.innerHTML = [
        '<div class="form-notice">',
        '  <strong>Inquiry prepared for ' + escapeHtml(AbidStore.CONFIG.legalName) + ".</strong> ",
        '  Since this is a static storefront, click <a href="' + escapeHtml(mailto) + '" style="text-decoration:underline;">open in your email client</a> to send directly to <span class="mono">' + escapeHtml(AbidStore.CONFIG.email) + "</span>.",
        "</div>"
      ].join("");

      form.reset();
    });
  }

  function bindGlobalUI() {
    document.addEventListener("click", function (event) {
      if (event.target.closest("[data-open-bag]")) {
        openDrawer();
        return;
      }

      if (event.target.closest("#abid-close-drawer") || event.target.id === "abid-backdrop") {
        closeAllOverlays();
        return;
      }

      const closeModalBtn = event.target.closest("[data-close-modal]");
      if (closeModalBtn) {
        closeModal(closeModalBtn.getAttribute("data-close-modal"));
        return;
      }

      if (event.target.matches(".modal.is-open")) {
        closeModal(event.target.id);
        return;
      }

      if (event.target.closest("[data-toggle-theme]")) {
        toggleTheme();
        return;
      }

      if (event.target.closest("[data-open-search]")) {
        openSearchPalette();
        return;
      }

      if (event.target.closest("[data-toggle-mobile-nav]")) {
        const nav = document.getElementById("abid-mobile-nav");
        const btn = event.target.closest("[data-toggle-mobile-nav]");
        if (nav && btn) {
          const open = nav.classList.toggle("is-open");
          btn.setAttribute("aria-expanded", String(open));
        }
        return;
      }

      const cmdProd = event.target.closest("[data-cmd-product]");
      if (cmdProd) {
        const id = cmdProd.getAttribute("data-cmd-product");
        closeModal("abid-search-modal");
        if (AbidStore.catalog && document.getElementById("catalog-root")) {
          AbidStore.catalog.openProductModal(id);
        } else {
          global.location.href = resolveUrl("index.html?product=" + encodeURIComponent(id));
        }
      }
    });

    document.addEventListener("input", function (event) {
      if (event.target && event.target.id === "abid-command-input") {
        renderCommandResults(event.target.value);
      }
    });

    document.addEventListener("keydown", function (event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearchPalette();
        return;
      }
      if (event.key === "Escape") {
        closeAllOverlays();
      }
    });
  }

  AbidStore.ui = {
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    openModal: openModal,
    closeModal: closeModal,
    showToast: showToast
  };

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    injectSharedShell();
    hydrateContactFields();
    AbidStore.cart.bindEvents();
    AbidStore.cart.syncUI();
    AbidStore.catalog.init();
    initContactForm();
    bindGlobalUI();
  });
})(window);
