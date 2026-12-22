// Campally: Home clean-up
// 1) Categories: a few quick buttons + a "More" dropdown (like the reference picture)
// 2) Price, hostel, Swaps and Saved are tucked behind a "Filters" button
// 3) Tidier product cards
(function () {
  // ===== Quick category buttons. Change this list if you want different ones. =====
  // Use the category names from home.html (data-cat). "all" must stay first.
  var SHORTCUTS = ["all", "electronics", "fashion"];

  // Short names for the buttons
  var SHORT_NAMES = {
    all: "All", academic: "Books", electronics: "Gadgets", hostel: "Hostel", fashion: "Fashion",
    food: "Food", phones: "Phones", laptops: "Laptops", appliances: "Kitchen", furniture: "Furniture",
    beauty: "Beauty", shoes: "Shoes"
  };

  var css =
    /* category row */
    ".hc-cats{display:flex; gap:8px; padding:12px 20px 8px 20px; align-items:center; overflow-x:auto; scrollbar-width:none;}" +
    ".hc-cats::-webkit-scrollbar{display:none;}" +
    ".hc-cat{flex:0 0 auto; display:inline-flex; align-items:center; gap:6px; padding:8px 14px; border-radius:999px; border:1px solid #E5E0D8; background:#fff; color:#444; font-size:13px; font-weight:700; cursor:pointer; white-space:nowrap;}" +
    ".hc-cat.active{background:#E8553D; border-color:#E8553D; color:#fff; box-shadow:0 4px 10px rgba(232,85,61,.25);}" +
    ".hc-more span{max-width:110px; overflow:hidden; text-overflow:ellipsis;}" +
    ".hc-more-panel{display:none; margin:0 20px 6px 20px; padding:10px; background:#fff; border:1px solid #EFEAE0; border-radius:14px; box-shadow:0 8px 24px rgba(30,27,75,.12); max-height:55vh; overflow-y:auto; grid-template-columns:1fr 1fr; gap:8px;}" +
    ".hc-more-panel.open{display:grid;}" +
    ".hc-menu-item{display:flex; align-items:center; gap:8px; padding:10px 12px; border-radius:12px; border:1px solid #EFEAE0; background:#FAF9F6; color:#444; font-size:12.5px; font-weight:700; text-align:left; text-decoration:none; cursor:pointer; line-height:1.25;}" +
    ".hc-menu-item i{color:#E8553D; width:16px; text-align:center; flex-shrink:0;}" +
    ".hc-menu-item.active{background:#FFF5F3; border-color:#E8553D; color:#E8553D;}" +
    /* search box and Filters button side by side */
    ".hc-search-row{display:flex; gap:8px; align-items:flex-end; padding:0 20px;}" +
    ".hc-search-row .search-bar{flex:1; min-width:0; padding:16px 0 0 0;}" +
    ".hc-filter-btn{flex:0 0 auto; height:43px; padding:0 14px; border:1px solid #E5E0D8; border-radius:12px; background:#fff; color:#444; font-size:13px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px;}" +
    ".hc-filter-btn.on{border-color:#E8553D; color:#E8553D; background:#FFF5F3;}" +
    ".hc-badge{background:#E8553D; color:#fff; font-size:11px; font-weight:800; min-width:18px; height:18px; border-radius:9px; display:none; align-items:center; justify-content:center; padding:0 5px;}" +
    /* the filter panel */
    ".hc-panel{display:none; margin:10px 20px 0 20px; padding:12px; background:#fff; border:1px solid #EFEAE0; border-radius:14px; box-shadow:0 2px 8px rgba(0,0,0,.04);}" +
    ".hc-panel.open{display:block;}" +
    ".hc-label{font-size:11px; font-weight:800; color:#999; text-transform:uppercase; letter-spacing:.4px; margin:0 0 6px 0;}" +
    ".hc-label.gap{margin-top:10px;}" +
    "#hc-panel .budget-pills-bar{padding:0 0 4px 0;}" +
    "#hc-panel .filter-bar{padding:0;}" +
    /* product cards: tidy text, no empty gap at the bottom */
    "#category-rows .category-row{align-items:flex-start !important;}" +
    "#category-rows .listing-title{display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; line-height:1.3; font-size:13.5px;}" +
    "#category-rows .listing-price{font-size:15px; margin-top:2px;}" +
    "#category-rows .card-badges{display:flex; flex-direction:column; align-items:flex-start; gap:4px; margin-top:6px;}" +
    "#category-rows .card-badges .badge-pill{max-width:100%; box-sizing:border-box; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:11px; padding:3px 8px;}" +
    "#category-rows .listing-info{padding-bottom:12px;}";

  var style = document.createElement("style");
  style.id = "hc-style";
  style.textContent = css;
  document.head.appendChild(style);

  // ---------------------------------------------------------------
  // 1) CATEGORIES: quick buttons + More
  // ---------------------------------------------------------------
  function buildCategories() {
    var orig = document.getElementById("category-chips");
    if (!orig || !orig.children.length) return false;
    if (document.getElementById("hc-cats")) return true;

    // read the existing category buttons
    var items = [];
    Array.prototype.forEach.call(orig.children, function (el) {
      var iEl = el.querySelector("i");
      var text = (el.textContent || "").replace(/\s+/g, " ").trim().replace(/^\uD83C\uDF1F\s*/, "");
      items.push({
        cat: el.getAttribute("data-cat"),
        href: el.getAttribute("href"),
        icon: iEl ? iEl.outerHTML : "",
        label: text
      });
    });
    if (!items.length) return false;

    var row = document.createElement("div");
    row.id = "hc-cats";
    row.className = "hc-cats";
    var panel = document.createElement("div");
    panel.id = "hc-more-panel";
    panel.className = "hc-more-panel";

    // pressing one of our buttons presses the matching old button
    function pick(cat) {
      var o = document.getElementById("category-chips");
      var el = o && o.querySelector('[data-cat="' + cat + '"]');
      if (el) el.click();
    }

    // quick buttons
    var shortcutEls = {};
    SHORTCUTS.forEach(function (cat) {
      var it = items.filter(function (x) { return x.cat === cat; })[0];
      if (!it) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "hc-cat";
      b.setAttribute("data-cat", cat);
      b.innerHTML = it.icon;
      b.appendChild(document.createTextNode((it.icon ? " " : "") + (SHORT_NAMES[cat] || it.label)));
      b.addEventListener("click", function () { pick(cat); panel.classList.remove("open"); });
      row.appendChild(b);
      shortcutEls[cat] = b;
    });

    // the More button
    var more = document.createElement("button");
    more.type = "button";
    more.className = "hc-cat hc-more";
    var moreLabel = document.createElement("span");
    moreLabel.textContent = "More";
    more.appendChild(moreLabel);
    more.insertAdjacentHTML("beforeend", ' <i class="fa-solid fa-chevron-down" style="font-size:11px;"></i>');
    more.addEventListener("click", function () { panel.classList.toggle("open"); });
    row.appendChild(more);

    // everything that is not a quick button goes inside More
    var menuEls = {};
    items.forEach(function (it) {
      if (it.cat && SHORTCUTS.indexOf(it.cat) !== -1) return;
      var node;
      if (it.href) {
        node = document.createElement("a");
        node.href = it.href;
      } else {
        node = document.createElement("button");
        node.type = "button";
        node.addEventListener("click", function () { pick(it.cat); panel.classList.remove("open"); });
        menuEls[it.cat] = node;
      }
      node.className = "hc-menu-item";
      node.innerHTML = it.icon;
      node.appendChild(document.createTextNode(" " + it.label));
      panel.appendChild(node);
    });

    // keep our buttons in step with the real selection
    function sync() {
      var o = document.getElementById("category-chips");
      var a = o && o.querySelector(".category-chip.active");
      var cat = a ? (a.getAttribute("data-cat") || "all") : "all";
      Object.keys(shortcutEls).forEach(function (k) { shortcutEls[k].classList.toggle("active", k === cat); });
      var inMore = SHORTCUTS.indexOf(cat) === -1 && !!menuEls[cat];
      more.classList.toggle("active", inMore);
      moreLabel.textContent = inMore ? (SHORT_NAMES[cat] || (menuEls[cat].textContent || "").trim()) : "More";
      Object.keys(menuEls).forEach(function (k) { menuEls[k].classList.toggle("active", k === cat); });
    }

    orig.parentNode.insertBefore(row, orig);
    orig.parentNode.insertBefore(panel, orig);
    orig.style.display = "none";   // hide the old row only now that the new one exists

    if (window.MutationObserver) {
      new MutationObserver(sync).observe(orig, { attributes: true, subtree: true, attributeFilter: ["class"] });
    }
    document.addEventListener("click", function (e) {
      if (!panel.classList.contains("open")) return;
      if (panel.contains(e.target) || more.contains(e.target)) return;
      panel.classList.remove("open");
    });
    sync();
    return true;
  }

  // ---------------------------------------------------------------
  // 2) FILTERS behind one button
  // ---------------------------------------------------------------
  var filterBtn = null;
  var badge = null;

  function isOn(btn) {
    if (!btn) return false;
    if (btn.classList.contains("active")) return true;
    var c = (btn.style.color || "").replace(/\s/g, "").toLowerCase();
    return c === "rgb(232,85,61)" || c === "#e8553d";
  }

  function countActive() {
    var n = 0;
    var pill = document.querySelector("#budget-pills .budget-pill.active");
    if (pill && pill.getAttribute("data-budget") !== "all") n++;
    var hall = document.getElementById("hall-filter");
    if (hall && hall.value && hall.value !== "all") n++;
    if (isOn(document.getElementById("swap-filter-btn"))) n++;
    if (isOn(document.getElementById("saved-filter-btn"))) n++;
    return n;
  }

  function refresh() {
    if (!filterBtn || !badge) return;
    var n = countActive();
    badge.textContent = n;
    badge.style.display = n ? "inline-flex" : "none";
    filterBtn.classList.toggle("on", n > 0);
  }

  function label(text, extraClass) {
    var d = document.createElement("div");
    d.className = "hc-label" + (extraClass ? " " + extraClass : "");
    d.textContent = text;
    return d;
  }

  function buildFilters() {
    var pills = document.getElementById("budget-pills");
    var filterBar = document.querySelector("#listings-view .filter-bar");
    var search = document.querySelector("#listings-view .search-bar");
    if (!pills || !filterBar || !search) return false;
    if (document.getElementById("hc-panel")) return true;

    var panel = document.createElement("div");
    panel.id = "hc-panel";
    panel.className = "hc-panel";
    panel.appendChild(label("Price"));
    panel.appendChild(pills);
    panel.appendChild(label("Hostel and more", "gap"));
    panel.appendChild(filterBar);

    var wa = document.getElementById("whatsapp-digest-btn");
    if (wa) {
      var box = wa.parentNode;
      if (box && box !== panel && box.children.length === 1 && box.id !== "listings-view") {
        box.style.padding = "10px 0 0 0";
        panel.appendChild(box);
      } else {
        wa.style.marginTop = "10px";
        panel.appendChild(wa);
      }
    }

    var row = document.createElement("div");
    row.className = "hc-search-row";
    search.parentNode.insertBefore(row, search);
    row.appendChild(search);

    filterBtn = document.createElement("button");
    filterBtn.type = "button";
    filterBtn.className = "hc-filter-btn";
    filterBtn.setAttribute("aria-label", "Filters");
    filterBtn.innerHTML = '<i class="fa-solid fa-sliders"></i> Filters <span class="hc-badge" id="hc-badge">0</span>';
    row.appendChild(filterBtn);
    badge = filterBtn.querySelector("#hc-badge");

    row.parentNode.insertBefore(panel, row.nextSibling);

    filterBtn.addEventListener("click", function () { panel.classList.toggle("open"); });
    panel.addEventListener("click", function () { setTimeout(refresh, 80); });
    panel.addEventListener("change", function () { setTimeout(refresh, 80); });

    refresh();
    return true;
  }

  // the old "Show all 24 categories" button is not needed any more
  function hideToggle() {
    var chips = document.getElementById("category-chips");
    if (!chips || !chips.parentNode) return;
    Array.prototype.forEach.call(chips.parentNode.children, function (el) {
      if (el === chips || el.id === "hc-panel" || el.id === "hc-cats" || el.id === "hc-more-panel") return;
      var t = (el.textContent || "").trim();
      if (t.length > 0 && t.length < 60 && /^(show|see|view)\s+(all|more|fewer|less)/i.test(t)) {
        el.style.display = "none";
      }
    });
  }

  // the page may still be loading, so try for a few seconds
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    var okCats = buildCategories();
    var okFilters = buildFilters();
    hideToggle();
    if (okFilters) refresh();
    if ((okCats && okFilters && tries > 15) || tries > 40) clearInterval(timer);
  }, 200);

  var chipsNow = document.getElementById("category-chips");
  if (chipsNow && chipsNow.parentNode && window.MutationObserver) {
    new MutationObserver(hideToggle).observe(chipsNow.parentNode, { childList: true });
  }
})();
