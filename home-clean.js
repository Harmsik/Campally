// Campally: Home clean-up
// One swipeable row of categories, the other filters tucked behind a "Filters" button,
// and tidier product cards.
(function () {
  var css =
    /* categories: one single row you swipe sideways, all categories visible */
    "#category-chips{flex-wrap:nowrap !important; overflow-x:auto !important; max-height:none !important; height:auto !important;}" +
    "#category-chips > .category-chip{display:inline-flex !important; flex-shrink:0 !important;}" +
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

  var filterBtn = null;
  var badge = null;

  // is a Swaps / Saved button switched on? (home.js marks them with colours or an "active" class)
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

  // the old "Show all 24 categories" button is not needed any more
  function hideToggle() {
    var chips = document.getElementById("category-chips");
    if (!chips || !chips.parentNode) return;
    Array.prototype.forEach.call(chips.parentNode.children, function (el) {
      if (el === chips || el.id === "hc-panel") return;
      var t = (el.textContent || "").trim();
      if (t.length > 0 && t.length < 60 && /^(show|see|view)\s+(all|more|fewer|less)/i.test(t)) {
        el.style.display = "none";
      }
    });
  }

  function build() {
    var chips = document.getElementById("category-chips");
    var pills = document.getElementById("budget-pills");
    var filterBar = document.querySelector("#listings-view .filter-bar");
    var search = document.querySelector("#listings-view .search-bar");
    if (!chips || !pills || !filterBar || !search) return false;
    if (document.getElementById("hc-panel")) return true;

    // 1) the panel, holding the existing filters (moved, not rebuilt)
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

    // 2) the search box and the Filters button in one row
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

  // the page may still be loading, so try for a few seconds
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    var ok = build();
    hideToggle();
    if (ok) refresh();
    if ((ok && tries > 15) || tries > 40) clearInterval(timer);
  }, 200);

  // if the toggle is drawn again later, hide it again
  var chipsNow = document.getElementById("category-chips");
  if (chipsNow && chipsNow.parentNode && window.MutationObserver) {
    new MutationObserver(hideToggle).observe(chipsNow.parentNode, { childList: true });
  }
})();
