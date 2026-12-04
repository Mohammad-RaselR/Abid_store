(function (global) {
  "use strict";

  const AbidStore = global.AbidStore;
  const STORAGE_KEY = "abidstore_bag_v1";
  const ZONE_KEY = "abidstore_zone_v1";

  const { escapeHtml, formatBDT, findProduct, resolveUrl } = AbidStore.utils;

  function loadBag() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (entry) {
        return entry && typeof entry.id === "string" && findProduct(entry.id) && Number(entry.qty) > 0;
      }).map(function (entry) {
        return { id: entry.id, qty: Math.min(99, Math.floor(Number(entry.qty))) };
      });
    } catch (_) {
      return [];
    }
  }

  function loadZone() {
    try {
      const z = global.localStorage.getItem(ZONE_KEY);
      return AbidStore.CONFIG.shippingRates[z] ? z : "dhaka";
    } catch (_) {
      return "dhaka";
    }
  }

  let bag = loadBag();
  let zone = loadZone();

  function save() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
      global.localStorage.setItem(ZONE_KEY, zone);
    } catch (_) {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }

  function getCount() {
    return bag.reduce(function (sum, entry) {
      return sum + entry.qty;
    }, 0);
  }

  function getSubtotal() {
    return bag.reduce(function (sum, entry) {
      const product = findProduct(entry.id);
      return sum + (product ? product.price * entry.qty : 0);
    }, 0);
  }

  function getShippingFee() {
    if (bag.length === 0) return 0;
    return AbidStore.CONFIG.shippingRates[zone].fee;
  }

  function getTotal() {
    return getSubtotal() + getShippingFee();
  }

  function syncUI() {
    const badges = document.querySelectorAll("[data-bag-count]");
    const count = getCount();
    badges.forEach(function (el) {
      el.textContent = String(count);
    });
    renderDrawer();
  }

  function addItem(productId, qty) {
    const product = findProduct(productId);
    if (!product) return;
    const amount = Math.max(1, Math.min(20, Math.floor(Number(qty) || 1)));
    const existing = bag.find(function (entry) {
      return entry.id === productId;
    });
    if (existing) {
      existing.qty = Math.min(99, existing.qty + amount);
    } else {
      bag.push({ id: productId, qty: amount });
    }
    save();
    syncUI();
    if (AbidStore.ui && AbidStore.ui.showToast) {
      AbidStore.ui.showToast("Added " + product.name + " to bag");
    }
  }

  function setQty(productId, nextQty) {
    const qty = Math.floor(Number(nextQty));
    if (qty <= 0) {
      removeItem(productId);
      return;
    }
    const existing = bag.find(function (entry) {
      return entry.id === productId;
    });
    if (existing) {
      existing.qty = Math.min(99, qty);
      save();
      syncUI();
    }
  }

  function removeItem(productId) {
    bag = bag.filter(function (entry) {
      return entry.id !== productId;
    });
    save();
    syncUI();
  }

  function setZone(nextZone) {
    if (AbidStore.CONFIG.shippingRates[nextZone]) {
      zone = nextZone;
      save();
      syncUI();
    }
  }

  function clear() {
    bag = [];
    save();
    syncUI();
  }

  function renderDrawer() {
    const body = document.getElementById("abid-bag-body");
    const footer = document.getElementById("abid-bag-footer");
    if (!body || !footer) return;

    if (bag.length === 0) {
      body.innerHTML = [
        '<div class="empty-state">',
        '  <p style="margin:0 0 8px;color:var(--ink);font-weight:500;">Your shopping bag is empty</p>',
        '  <p style="margin:0;font-size:0.8125rem;">Browse the catalog to add items for Dhaka or nationwide delivery.</p>',
        "</div>"
      ].join("");
      footer.innerHTML = "";
      return;
    }

    body.innerHTML = bag.map(function (entry) {
      const p = findProduct(entry.id);
      if (!p) return "";
      return [
        '<div class="cart-item" data-cart-id="' + escapeHtml(p.id) + '">',
        '  <div class="cart-thumb"><img src="' + escapeHtml(resolveUrl(p.image)) + '" alt="' + escapeHtml(p.name) + '"></div>',
        "  <div>",
        '    <div style="font-weight:500;font-size:0.875rem;">' + escapeHtml(p.name) + "</div>",
        '    <div class="mono" style="font-size:0.75rem;color:var(--ink-muted);">' + escapeHtml(p.sku) + " · " + formatBDT(p.price) + "</div>",
        '    <div class="qty-control">',
        '      <button type="button" data-qty-dec="' + escapeHtml(p.id) + '" aria-label="Decrease quantity">−</button>',
        "      <span>" + entry.qty + "</span>",
        '      <button type="button" data-qty-inc="' + escapeHtml(p.id) + '" aria-label="Increase quantity">+</button>',
        "    </div>",
        "  </div>",
        '  <div style="text-align:right;">',
        '    <div class="mono" style="font-weight:600;font-size:0.875rem;">' + formatBDT(p.price * entry.qty) + "</div>",
        '    <button type="button" data-remove-item="' + escapeHtml(p.id) + '" style="margin-top:8px;border:0;background:none;color:var(--ink-muted);font-size:0.75rem;text-decoration:underline;padding:0;">Remove</button>',
        "  </div>",
        "</div>"
      ].join("");
    }).join("");

    const rates = AbidStore.CONFIG.shippingRates;
    footer.innerHTML = [
      '<div class="field" style="margin-bottom:12px;">',
      '  <label for="abid-zone-select">Delivery Zone</label>',
      '  <select id="abid-zone-select" class="input">',
      '    <option value="dhaka"' + (zone === "dhaka" ? " selected" : "") + ">" + escapeHtml(rates.dhaka.label) + " — " + formatBDT(rates.dhaka.fee) + "</option>",
      '    <option value="outsideDhaka"' + (zone === "outsideDhaka" ? " selected" : "") + ">" + escapeHtml(rates.outsideDhaka.label) + " — " + formatBDT(rates.outsideDhaka.fee) + "</option>",
      "  </select>",
      "</div>",
      '<div class="summary-row"><span>Subtotal</span><span class="mono">' + formatBDT(getSubtotal()) + "</span></div>",
      '<div class="summary-row"><span>Delivery</span><span class="mono">' + formatBDT(getShippingFee()) + "</span></div>",
      '<div class="summary-row summary-row--total"><span>Estimated Total</span><span class="mono">' + formatBDT(getTotal()) + "</span></div>",
      '<button type="button" id="abid-open-checkout" class="btn btn--primary btn--lg" style="width:100%;margin-top:12px;">Proceed to Order Request</button>'
    ].join("");
  }

  function openCheckoutModal() {
    const modalBody = document.getElementById("abid-checkout-body");
    if (!modalBody || bag.length === 0) return;

    const itemLines = bag.map(function (entry) {
      const p = findProduct(entry.id);
      return p
        ? "<tr><td>" + escapeHtml(p.name) + ' <span class="mono" style="color:var(--ink-muted);">×' + entry.qty + '</span></td><td class="mono" style="text-align:right;">' + formatBDT(p.price * entry.qty) + "</td></tr>"
        : "";
    }).join("");

    const rateInfo = AbidStore.CONFIG.shippingRates[zone];

    modalBody.innerHTML = [
      '<div class="callout" style="margin-bottom:16px;">',
      '  <div class="callout-icon" aria-hidden="true">▸</div>',
      "  <div><strong>Order Review &amp; Dispatch Confirmation:</strong> Submit your delivery details below to generate an itemized order reference for Cash on Delivery or mobile transfer settlement.</div>",
      "</div>",
      '<div class="table-wrap" style="margin-bottom:18px;">',
      '  <table class="notion-table">',
      "    <thead><tr><th>Item</th><th style=\"text-align:right;\">Amount</th></tr></thead>",
      "    <tbody>",
      itemLines,
      '      <tr><td>Delivery (' + escapeHtml(rateInfo.label) + ')</td><td class="mono" style="text-align:right;">' + formatBDT(getShippingFee()) + "</td></tr>",
      '      <tr><td><strong>Total Payable</strong></td><td class="mono" style="text-align:right;"><strong>' + formatBDT(getTotal()) + "</strong></td></tr>",
      "    </tbody>",
      "  </table>",
      "</div>",
      '<form id="abid-checkout-form" class="form-grid" novalidate>',
      '  <div class="form-row-two">',
      '    <div class="field"><label for="co-name">Full Name *</label><input id="co-name" name="name" class="input" required placeholder="e.g. Tariqul Islam"></div>',
      '    <div class="field"><label for="co-phone">Mobile Number *</label><input id="co-phone" name="phone" class="input mono" required placeholder="+880 17XX-XXXXXX"></div>',
      "  </div>",
      '  <div class="form-row-two">',
      '    <div class="field"><label for="co-email">Email (for receipt)</label><input id="co-email" name="email" type="email" class="input" placeholder="you@example.com"></div>',
      '    <div class="field"><label for="co-payment">Payment Method *</label>',
      '      <select id="co-payment" name="payment" class="input">',
      '        <option value="Cash on Delivery">Cash on Delivery (COD)</option>',
      '        <option value="bKash / Nagad">bKash / Nagad Merchant</option>',
      '        <option value="Bank Transfer">Bank Transfer</option>',
      "      </select>",
      "    </div>",
      "  </div>",
      '  <div class="field"><label for="co-address">Full Delivery Address *</label><textarea id="co-address" name="address" class="textarea" style="min-height:76px;" required placeholder="House, Road, Area, Thana, District"></textarea></div>',
      '  <div id="co-error" class="field-error" role="alert"></div>',
      '  <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:4px;">',
      '    <button type="button" class="btn" data-close-modal="abid-checkout-modal">Cancel</button>',
      '    <button type="submit" class="btn btn--primary">Confirm Order Request</button>',
      "  </div>",
      "</form>"
    ].join("");

    AbidStore.ui.closeDrawer();
    AbidStore.ui.openModal("abid-checkout-modal");
  }

  function handleCheckoutSubmit(form) {
    const errorEl = document.getElementById("co-error");
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const email = form.email.value.trim();
    const address = form.address.value.trim();
    const payment = form.payment.value;

    const digits = phone.replace(/\D/g, "");
    if (name.length < 2) {
      errorEl.textContent = "Please enter your full name.";
      return;
    }
    if (digits.length < 10 || digits.length > 15) {
      errorEl.textContent = "Please enter a valid mobile number (e.g. 017XXXXXXXX or +88017XXXXXXXX).";
      return;
    }
    if (address.length < 8) {
      errorEl.textContent = "Please provide a complete delivery street address.";
      return;
    }

    const now = new Date();
    const pad = function (n) { return String(n).padStart(2, "0"); };
    const refId = "AS-" + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + "-" + String(Math.floor(1000 + Math.random() * 9000));
    const snapshotTotal = getTotal();
    const snapshotItems = bag.map(function (entry) {
      const p = findProduct(entry.id);
      return p ? p.name + " (" + p.sku + ") × " + entry.qty + " = " + formatBDT(p.price * entry.qty) : "";
    }).filter(Boolean);

    const modalBody = document.getElementById("abid-checkout-body");
    const mailBody = encodeURIComponent(
      "Order Reference: " + refId +
      "\nCustomer: " + name +
      "\nPhone: " + phone +
      "\nAddress: " + address +
      "\nPayment: " + payment +
      "\n\nItems:\n" + snapshotItems.join("\n") +
      "\nDelivery: " + AbidStore.CONFIG.shippingRates[zone].label + " (" + formatBDT(getShippingFee()) + ")" +
      "\nTotal: " + formatBDT(snapshotTotal)
    );

    clear();

    modalBody.innerHTML = [
      '<div class="form-notice" style="margin-bottom:16px;">',
      '  <div class="mono" style="font-size:0.75rem;color:var(--ink-muted);margin-bottom:4px;">ORDER REFERENCE GENERATED</div>',
      '  <div class="mono" style="font-size:1.15rem;font-weight:700;">' + escapeHtml(refId) + "</div>",
      "</div>",
      '<div class="properties-block" style="margin-top:0;margin-bottom:18px;">',
      '  <div class="properties-row"><div class="properties-key">Customer</div><div class="properties-val">' + escapeHtml(name) + " · " + escapeHtml(phone) + "</div></div>",
      email ? '  <div class="properties-row"><div class="properties-key">Email</div><div class="properties-val">' + escapeHtml(email) + "</div></div>" : "",
      '  <div class="properties-row"><div class="properties-key">Delivery Address</div><div class="properties-val">' + escapeHtml(address) + "</div></div>",
      '  <div class="properties-row"><div class="properties-key">Payment Method</div><div class="properties-val">' + escapeHtml(payment) + "</div></div>",
      '  <div class="properties-row"><div class="properties-key">Total Payable</div><div class="properties-val mono"><strong>' + formatBDT(snapshotTotal) + "</strong></div></div>",
      "</div>",
      '<p style="font-size:0.84375rem;color:var(--ink-secondary);margin-bottom:16px;">Print or save this reference, or forward your order summary directly to the ABID STORE dispatch desk.</p>',
      '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;">',
      '  <a class="btn" href="mailto:' + escapeHtml(AbidStore.CONFIG.email) + "?subject=" + encodeURIComponent("Order " + refId + " — ABID STORE") + "&body=" + mailBody + '">Send via Email Client</a>',
      '  <button type="button" class="btn" onclick="window.print()">Print Receipt</button>',
      '  <button type="button" class="btn btn--primary" data-close-modal="abid-checkout-modal">Done</button>',
      "</div>"
    ].join("");
  }

  function bindEvents() {
    document.addEventListener("click", function (event) {
      const incBtn = event.target.closest("[data-qty-inc]");
      if (incBtn) {
        const id = incBtn.getAttribute("data-qty-inc");
        const entry = bag.find(function (item) { return item.id === id; });
        if (entry) setQty(id, entry.qty + 1);
        return;
      }

      const decBtn = event.target.closest("[data-qty-dec]");
      if (decBtn) {
        const id = decBtn.getAttribute("data-qty-dec");
        const entry = bag.find(function (item) { return item.id === id; });
        if (entry) setQty(id, entry.qty - 1);
        return;
      }

      const removeBtn = event.target.closest("[data-remove-item]");
      if (removeBtn) {
        removeItem(removeBtn.getAttribute("data-remove-item"));
        return;
      }

      if (event.target.closest("#abid-open-checkout")) {
        openCheckoutModal();
      }
    });

    document.addEventListener("change", function (event) {
      if (event.target && event.target.id === "abid-zone-select") {
        setZone(event.target.value);
      }
    });

    document.addEventListener("submit", function (event) {
      if (event.target && event.target.id === "abid-checkout-form") {
        event.preventDefault();
        handleCheckoutSubmit(event.target);
      }
    });
  }

  AbidStore.cart = {
    addItem: addItem,
    setQty: setQty,
    removeItem: removeItem,
    clear: clear,
    syncUI: syncUI,
    bindEvents: bindEvents
  };
})(window);
