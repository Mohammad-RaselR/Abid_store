(function (global) {
  "use strict";

  const AbidStore = global.AbidStore;
  const { escapeHtml, formatBDT, findProduct } = AbidStore.utils;

  const state = {
    category: "All",
    query: "",
    sort: "featured",
    view: "grid"
  };

  function getFilteredProducts() {
    const q = state.query.trim().toLowerCase();
    const list = AbidStore.PRODUCTS.filter(function (p) {
      const catMatch = state.category === "All" || p.category === state.category;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [p.name, p.sku, p.category, p.summary].join(" ").toLowerCase();
      return haystack.indexOf(q) !== -1;
    });

    if (state.sort === "price-asc") {
      return list.slice().sort(function (a, b) { return a.price - b.price; });
    }
    if (state.sort === "price-desc") {
      return list.slice().sort(function (a, b) { return b.price - a.price; });
    }
    return list;
  }

  function renderGrid(items) {
    return [
      '<div class="product-grid">',
      items.map(function (p) {
        return [
          '<article class="product-card">',
          '  <div class="product-media" data-open-product="' + escapeHtml(p.id) + '" role="button" tabindex="0" aria-label="View details for ' + escapeHtml(p.name) + '">',
          '    <span class="product-sku-badge">' + escapeHtml(p.sku) + "</span>",
          '    <img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" loading="lazy">',
          "  </div>",
          '  <div class="product-body">',
          '    <div class="product-meta"><span>' + escapeHtml(p.category) + '</span><span>' + escapeHtml(p.stock) + "</span></div>",
          '    <h3 class="product-title" data-open-product="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + "</h3>",
          '    <p class="product-spec">' + escapeHtml(p.summary) + "</p>",
          '    <div class="product-footer">',
          '      <span class="product-price">' + formatBDT(p.price) + "</span>",
          '      <button type="button" class="btn btn--primary" data-add-bag="' + escapeHtml(p.id) + '">Add to Bag</button>',
          "    </div>",
          "  </div>",
          "</article>"
        ].join("");
      }).join(""),
      "</div>"
    ].join("");
  }

  function renderTable(items) {
    return [
      '<div class="table-wrap">',
      '  <table class="notion-table">',
      "    <thead>",
      "      <tr><th>Item</th><th>SKU</th><th>Category</th><th>Status</th><th>Price</th><th>Action</th></tr>",
      "    </thead>",
      "    <tbody>",
      items.map(function (p) {
        return [
          "<tr>",
          '  <td><button type="button" data-open-product="' + escapeHtml(p.id) + '" style="border:0;background:none;padding:0;text-align:left;font-weight:600;">' + escapeHtml(p.name) + "</button></td>",
          '  <td class="mono" style="color:var(--ink-muted);font-size:0.8125rem;">' + escapeHtml(p.sku) + "</td>",
          "  <td>" + escapeHtml(p.category) + "</td>",
          '  <td><span class="stock-tag"><span class="status-dot"></span>' + escapeHtml(p.stock) + "</span></td>",
          '  <td class="mono" style="font-weight:600;">' + formatBDT(p.price) + "</td>",
          '  <td><button type="button" class="btn" data-add-bag="' + escapeHtml(p.id) + '">Add</button></td>',
          "</tr>"
        ].join("");
      }).join(""),
      "    </tbody>",
      "  </table>",
      "</div>"
    ].join("");
  }

  function renderCatalog() {
    const container = document.getElementById("catalog-items");
    const countLabel = document.getElementById("catalog-count");
    if (!container) return;

    const items = getFilteredProducts();
    if (countLabel) {
      countLabel.textContent = items.length + (items.length === 1 ? " item" : " items");
    }

    if (items.length === 0) {
      container.innerHTML = [
        '<div class="empty-state">',
        '  <p style="margin:0 0 8px;color:var(--ink);font-weight:500;">No matching products found</p>',
        '  <button type="button" id="catalog-reset-btn" class="btn">Reset Filters</button>',
        "</div>"
      ].join("");
      return;
    }

    container.innerHTML = state.view === "table" ? renderTable(items) : renderGrid(items);
  }

  function renderFilterPills() {
    const pillsWrap = document.getElementById("catalog-pills");
    if (!pillsWrap) return;

    pillsWrap.innerHTML = AbidStore.CATEGORIES.map(function (cat) {
      const isSelected = state.category === cat;
      const active = isSelected ? " is-active" : "";
      return '<button type="button" class="pill' + active + '" aria-pressed="' + String(isSelected) + '" data-category="' + escapeHtml(cat) + '">' + escapeHtml(cat) + "</button>";
    }).join("");
  }

  function openProductModal(productId) {
    const product = findProduct(productId);
    const body = document.getElementById("abid-product-body");
    const titleEl = document.getElementById("abid-product-modal-title");
    if (!product || !body) return;

    if (titleEl) {
      titleEl.textContent = product.sku + " · " + product.category;
    }

    const specRows = Object.keys(product.specs).map(function (key) {
      return [
        '<div class="properties-row">',
        '  <div class="properties-key">' + escapeHtml(key) + "</div>",
        '  <div class="properties-val">' + escapeHtml(product.specs[key]) + "</div>",
        "</div>"
      ].join("");
    }).join("");

    body.innerHTML = [
      '<div class="modal-product-grid">',
      '  <div class="modal-media"><img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.name) + '"></div>',
      "  <div>",
      '    <div class="stock-tag" style="margin-bottom:10px;"><span class="status-dot"></span>' + escapeHtml(product.stock) + "</div>",
      '    <h2 style="margin:0 0 8px;font-size:1.35rem;letter-spacing:-0.02em;">' + escapeHtml(product.name) + "</h2>",
      '    <div class="mono" style="font-size:1.15rem;font-weight:700;margin-bottom:12px;">' + formatBDT(product.price) + "</div>",
      '    <p style="margin:0 0 16px;color:var(--ink-secondary);font-size:0.9rem;">' + escapeHtml(product.summary) + "</p>",
      '    <div style="display:flex;gap:10px;align-items:center;">',
      '      <label for="modal-qty-input" class="sr-only">Quantity</label>',
      '      <input id="modal-qty-input" type="number" min="1" max="20" value="1" class="input mono" style="width:74px;">',
      '      <button type="button" class="btn btn--primary" id="modal-add-btn" data-modal-add="' + escapeHtml(product.id) + '" style="flex:1;">Add to Bag</button>',
      "    </div>",
      "  </div>",
      "</div>",
      '<div class="properties-block" style="margin-top:20px;">',
      specRows,
      "</div>"
    ].join("");

    AbidStore.ui.openModal("abid-product-modal");
  }

  function init() {
    const root = document.getElementById("catalog-root");
    if (!root) return;

    renderFilterPills();
    renderCatalog();

    try {
      const params = new URLSearchParams(global.location.search);
      const requestedId = params.get("product");
      if (requestedId && findProduct(requestedId)) {
        openProductModal(requestedId);
      }
    } catch (_) {
      // Ignore URLSearchParams issues on older environments.
    }

    const searchInput = document.getElementById("catalog-search");
    const sortSelect = document.getElementById("catalog-sort");

    if (searchInput) {
      searchInput.addEventListener("input", function (event) {
        state.query = event.target.value;
        renderCatalog();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", function (event) {
        state.sort = event.target.value;
        renderCatalog();
      });
    }

    document.addEventListener("click", function (event) {
      const catBtn = event.target.closest("[data-category]");
      if (catBtn) {
        state.category = catBtn.getAttribute("data-category");
        renderFilterPills();
        renderCatalog();
        return;
      }

      const viewBtn = event.target.closest("[data-view-mode]");
      if (viewBtn) {
        state.view = viewBtn.getAttribute("data-view-mode");
        document.querySelectorAll("[data-view-mode]").forEach(function (btn) {
          const isCurrent = btn === viewBtn;
          btn.classList.toggle("is-active", isCurrent);
          btn.setAttribute("aria-pressed", String(isCurrent));
        });
        renderCatalog();
        return;
      }

      const addBtn = event.target.closest("[data-add-bag]");
      if (addBtn) {
        AbidStore.cart.addItem(addBtn.getAttribute("data-add-bag"), 1);
        return;
      }

      const openProd = event.target.closest("[data-open-product]");
      if (openProd) {
        openProductModal(openProd.getAttribute("data-open-product"));
        return;
      }

      const modalAdd = event.target.closest("[data-modal-add]");
      if (modalAdd) {
        const qtyInput = document.getElementById("modal-qty-input");
        const qty = qtyInput ? Number(qtyInput.value) : 1;
        AbidStore.cart.addItem(modalAdd.getAttribute("data-modal-add"), qty);
        AbidStore.ui.closeModal("abid-product-modal");
        return;
      }

      if (event.target && event.target.id === "catalog-reset-btn") {
        state.category = "All";
        state.query = "";
        if (searchInput) searchInput.value = "";
        renderFilterPills();
        renderCatalog();
      }
    });

    document.addEventListener("keydown", function (event) {
      if ((event.key === "Enter" || event.key === " ") && event.target.matches(".product-media[data-open-product]")) {
        event.preventDefault();
        openProductModal(event.target.getAttribute("data-open-product"));
      }
    });
  }

  AbidStore.catalog = {
    init: init,
    openProductModal: openProductModal
  };
})(window);
