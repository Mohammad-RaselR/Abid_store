(function (global) {
  "use strict";

  const AbidStore = (global.AbidStore = global.AbidStore || {});

  AbidStore.CONFIG = {
    legalName: "ABID STORE",
    tagline: "Everyday Goods, Curated Retail.",
    address: "7/3/C/5 Rajarbagh, Dhaka 1214, Bangladesh",
    registrationNo: "C-169387/2018",
    incorporationDate: "4 October 2018",
    registry: "Registrar of Joint Stock Companies and Firms (RJSC), Bangladesh",
    email: "info@abidstore.site",
    phone: "",
    hours: "Saturday – Thursday, 10:00 AM – 8:00 PM (BST)",
    currencySymbol: "৳",
    shippingRates: {
      dhaka: { label: "Inside Dhaka (24–48 hrs)", fee: 70 },
      outsideDhaka: { label: "Nationwide Bangladesh (2–4 days)", fee: 130 }
    }
  };

  AbidStore.PAGES = [
    { title: "Storefront & Catalog", url: "index.html", section: "Shop", keywords: "home catalog products store" },
    { title: "About & Corporate Profile", url: "about.html", section: "Company", keywords: "about company incorporation rjsc address abidledger" },
    { title: "Shipping & Returns", url: "shipping.html", section: "Policies", keywords: "delivery courier dhaka cod returns refund" },
    { title: "Store Privacy Policy", url: "privacy.html", section: "Legal", keywords: "privacy data customer order information" },
    { title: "Store Terms & Conditions", url: "terms.html", section: "Legal", keywords: "terms conditions warranty law dhaka" },
    { title: "AbidLedger App Privacy Policy", url: "Policy/policy.html", section: "AbidLedger", keywords: "abidledger app mobile privacy policy ccpa gdpr" },
    { title: "AbidLedger App Terms & Conditions", url: "Policy/term_condition.html", section: "AbidLedger", keywords: "abidledger app mobile terms conditions dsa" },
    { title: "Contact & Store Desk", url: "contact.html", section: "Support", keywords: "contact email address rajarbagh hours message" }
  ];

  AbidStore.CATEGORIES = [
    "All",
    "Desk & Stationery",
    "Everyday Carry",
    "Home & Living",
    "Tech Essentials"
  ];

  AbidStore.PRODUCTS = [
    {
      id: "as-nb-01",
      sku: "AS-DSK-001",
      name: "Hardcover Grid Notebook A5",
      category: "Desk & Stationery",
      price: 680,
      stock: "In Stock",
      summary: "240 pages of 100gsm acid-free ivory paper with crisp 5mm square grid and lay-flat Smyth-sewn binding.",
      image: "assets/img/products/notebook-grid.svg",
      specs: {
        Dimensions: "148 × 210 mm (A5)",
        Paper: "100gsm uncoated archival stock",
        Binding: "Lay-flat thread sewn, ribbon marker",
        Cover: "Matte black linen board"
      }
    },
    {
      id: "as-dm-02",
      sku: "AS-DSK-002",
      name: "Merino Felt Desk Mat",
      category: "Desk & Stationery",
      price: 1450,
      stock: "In Stock",
      summary: "Structured 4mm charcoal wool-blend desk mat engineered to dampen keyboard acoustics and organize workspace tools.",
      image: "assets/img/products/desk-mat.svg",
      specs: {
        Dimensions: "800 × 400 × 4 mm",
        Material: "30% Merino wool / 70% recycled felt",
        Backing: "Anti-slip natural rubber dot grid",
        Care: "Spot clean with cold water"
      }
    },
    {
      id: "as-ct-03",
      sku: "AS-EDC-001",
      name: "14oz Utility Canvas Tote",
      category: "Everyday Carry",
      price: 1150,
      stock: "In Stock",
      summary: "Unbleached heavy cotton duck tote with reinforced gusset base, internal 15-inch laptop sleeve, and key tether.",
      image: "assets/img/products/canvas-tote.svg",
      specs: {
        Capacity: "18 Liters (fits 15\" laptop)",
        Fabric: "14oz organic cotton canvas",
        Stitching: "Double-bar-tacked stress seams",
        Pockets: "1 interior zip pocket, 2 slip sleeves"
      }
    },
    {
      id: "as-cf-04",
      sku: "AS-EDC-002",
      name: "Slim Grain Card Folio",
      category: "Everyday Carry",
      price: 1350,
      stock: "In Stock",
      summary: "Compact bifold card holder holding up to 6 cards and folded BDT notes without pocket bulk.",
      image: "assets/img/products/card-folio.svg",
      specs: {
        Dimensions: "102 × 72 × 8 mm",
        Material: "Vegetable-tanned top-grain leather",
        Capacity: "6 cards + folded currency slot",
        Finish: "Matte black edge-painted"
      }
    },
    {
      id: "as-tf-05",
      sku: "AS-HOM-001",
      name: "Matte Steel Thermal Flask 500ml",
      category: "Home & Living",
      price: 1650,
      stock: "In Stock",
      summary: "Double-wall vacuum insulated 304 stainless steel bottle keeping drinks cold 24 hours or hot 12 hours.",
      image: "assets/img/products/thermal-flask.svg",
      specs: {
        Volume: "500 ml",
        Material: "Food-grade 18/8 (304) stainless steel",
        Coating: "Scratch-resistant matte powder coat",
        Cap: "Leakproof silicone gasket screw cap"
      }
    },
    {
      id: "as-cm-06",
      sku: "AS-HOM-002",
      name: "Stoneware Mug Pair (300ml × 2)",
      category: "Home & Living",
      price: 1290,
      stock: "Limited",
      summary: "Kiln-fired matte monochrome stoneware mugs balanced for daily tea or pour-over coffee service.",
      image: "assets/img/products/ceramic-pour.svg",
      specs: {
        Capacity: "300 ml per mug (set of 2)",
        Material: "High-fired stoneware clay",
        Finish: "Satin chalk white & charcoal glaze",
        Safety: "Dishwasher and microwave safe"
      }
    },
    {
      id: "as-bc-07",
      sku: "AS-TCH-001",
      name: "USB-C 100W Braided Cable (2m)",
      category: "Tech Essentials",
      price: 850,
      stock: "In Stock",
      summary: "E-marker equipped USB-C to USB-C Power Delivery cable wrapped in tightly woven black nylon braid.",
      image: "assets/img/products/braided-cable.svg",
      specs: {
        Length: "2.0 meters",
        Power: "Up to 100W (20V/5A) USB-PD",
        Data: "480 Mbps USB 2.0 sync",
        Connectors: "Anodized aluminum strain relief"
      }
    },
    {
      id: "as-as-08",
      sku: "AS-TCH-002",
      name: "Folding Aluminum Laptop Riser",
      category: "Tech Essentials",
      price: 1950,
      stock: "In Stock",
      summary: "Precision-machined 6-angle portable laptop stand supporting 11\" to 16\" devices with silicone contact pads.",
      image: "assets/img/products/aluminum-stand.svg",
      specs: {
        Material: "Bead-blasted aluminum alloy",
        Adjustment: "6 ergonomic angles (15°–40°)",
        Weight: "245 g (folds flat to 4mm)",
        Compatibility: "11\" to 16\" laptops & tablets"
      }
    }
  ];

  AbidStore.utils = {
    escapeHtml: function (value) {
      return String(value == null ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },
    formatBDT: function (amount) {
      const num = Number(amount) || 0;
      return AbidStore.CONFIG.currencySymbol + num.toLocaleString("en-US");
    },
    findProduct: function (id) {
      return AbidStore.PRODUCTS.find(function (item) {
        return item.id === id;
      }) || null;
    },
    resolveUrl: function (relPath) {
      const base = document.documentElement.getAttribute("data-base") || "";
      return base + relPath;
    }
  };
})(window);

