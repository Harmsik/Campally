// Campally: Home clean-up
// 1) "Shop by Category": a grid of square photo tiles + a "More" card with a dropdown list
// 2) Price, hostel, Swaps and Saved are tucked behind a "Filters" button
// 3) Tidier product cards
(function () {
  // ===== The 5 photo tiles. Keep it at 5 so the grid is a clean 3 x 2 with "More". =====
  // cat   = the category name used by the page (do not change)
  // name  = the short name shown on the tile
  // photo = the photo file you upload to your repo (square picture)
  // c1/c2 = colours shown if the photo is not uploaded yet
  var TILES = [
    { cat: "academic",    name: "Textbooks", photo: "/new%20home/cat-textbooks.jpg", c1: "#4338CA", c2: "#818CF8", icon: "fa-solid fa-book" },
    { cat: "electronics", name: "Gadgets",   photo: "/new%20home/cat-gadgets.jpg",   c1: "#0F766E", c2: "#2DD4BF", icon: "fa-solid fa-laptop" },
    { cat: "hostel",      name: "Hostel",    photo: "/new%20home/cat-hostel.jpg",    c1: "#6D28D9", c2: "#A78BFA", icon: "fa-solid fa-bed" },
    { cat: "fashion",     name: "Fashion",   photo: "/new%20home/cat-fashion.jpg",   c1: "#BE185D", c2: "#F472B6", icon: "fa-solid fa-shirt" },
    { cat: "food",        name: "Food",      photo: "/new%20home/cat-food.jpg",      c1: "#C2410C", c2: "#FB923C", icon: "fa-solid fa-burger" }
  ];

  var css =
    /* Shop by Category */
    ".hc-sec{padding:14px 20px 4px 20px;}" +
    ".hc-sec-head{display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:10px;}" +
    ".hc-sec-line{width:24px; height:3px; border-radius:2px; background:#E8553D; margin-bottom:6px;}" +
    ".hc-sec-title{font-size:17px; font-weight:800; color:#1E1B4B; line-height:1.1;}" +
    ".hc-sec-link{font-size:12.5px; font-weight:700; color:#999; background:none; border:0; cursor:pointer; padding:4px 0;}" +
    ".hc-sec-link.on{color:#E8553D;}" +
    ".hc-grid{display:grid; grid-template-columns:repeat(3,1fr); gap:10px; max-width:560px;}" +
    ".hc-tile{position:relative; width:100%; aspect-ratio:1/1; border-radius:18px; border:0; padding:0; overflow:hidden; cursor:pointer; text-align:left; display:block; box-sizing:border-box; color:#fff;}" +
    ".hc-tile.active{box-shadow:0 0 0 3px #E8553D;}" +
    ".hc-fallback{position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-size:30px; color:rgba(255,255,255,.55); padding-bottom:14px;}" +
    ".hc-img{position:absolute; inset:0; width:100%; height:100%; object-fit:cover;}" +
    ".hc-shade{position:absolute; inset:0; background:linear-gradient(to top, rgba(0,0,0,.62) 0%, rgba(0,0,0,0) 58%);}" +
    ".hc-name{position:absolute; left:10px; right:8px; bottom:8px; font-size:12.5px; font-weight:800; line-height:1.15; text-shadow:0 1px 3px rgba(0,0,0,.4);}" +
    ".hc-check{position:absolute; top:8px; right:8px; width:22px; height:22px; border-radius:50%; background:#E8553D; color:#fff; display:none; align-items:center; justify-content:center; font-size:11px;}" +
    ".hc-tile.active .hc-check{display:flex;}" +
    /* the More card */
    ".hc-more{background:#F5F3EE; border:1px dashed #D8D2C6; color:#2B2B2B;}" +
    ".hc-more .hc-more-in{position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; padding:8px; text-align:center;}" +
    ".hc-more .hc-more-ic{width:36px; height:36px; border-radius:12px; background:#fff; color:#E8553D; display:flex; align-items:center; justify-content:center; font-size:16px; box-shadow:0 2px 6px rgba(0,0,0,.06);}" +
    ".hc-more .hc-more-name{font-size:12.5px; font-weight:800; line-height:1.15;}" +
    ".hc-more .hc-more-sub{font-size:10.5px; color:#888; font-weight:600;}" +
    ".hc-more.active{background:#FFF5F3; border:1px solid #E8553D; color:#E8553D;}" +
    /* the dropdown list under the grid */
    ".hc-list{display:none; margin-top:10px; background:#fff; border:1px solid #EFEAE0; border-radius:16px; box-shadow:0 8px 24px rgba(30,27,75,.10); max-height:52vh; overflow-y:auto; max-width:560px;}" +
    ".hc-list.open{display:block;}" +
    ".hc-row{display:flex; align-items:center; gap:12px; width:100%; padding:12px 14px; border:0; border-bottom:1px solid #F3EFE8; background:#fff; font-size:14px; font-weight:700; color:#2B2B2B; text-align:left; cursor:pointer; text-decoration:none; box-sizing:border-box;}" +
    ".hc-row:last-child{border-bottom:0;}" +
    ".hc-row .ic{width:28px; height:28px; border-radius:9px; background:#FFF5F3; color:#E8553D; display:inline-flex; align-items:center; justify-content:center; font-size:13px; flex-shrink:0;}" +
    ".hc-row .go{margin-left:auto; color:#B0AAA0; font-size:12px;}" +
    ".hc-row.active{background:#FFF5F3; color:#E8553D;}" +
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
  // 1) SHOP BY CATEGORY
  // ---------------------------------------------------------------
  var tileEls = {};       // category -> tile button
  var rowEls = {};        // category -> row in the More list
  var moreTile = null;
  var moreName = null;
  var moreSub = null;
  var moreList = null;
  var clearLink = null;
  var moreCount = 0;
  var observersSet = false;
  var rebuildTimer = null;

  function activeCat() {
    var o = document.getElementById("category-chips");
    var a = o && o.querySelector(".category-chip.active");
    return a ? (a.getAttribute("data-cat") || "all") : "all";
  }

  function pick(cat) {
    var o = document.getElementById("category-chips");
    var el = o && o.querySelector('[data-cat="' + cat + '"]');
    if (el) el.click();
  }

  function closeList() {
    if (moreList) moreList.classList.remove("open");
  }

  function sync() {
    var cat = activeCat();
    Object.keys(tileEls).forEach(function (k) { tileEls[k].classList.toggle("active", k === cat); });
    Object.keys(rowEls).forEach(function (k) { rowEls[k].classList.toggle("active", k === cat); });
    if (moreTile) {
      var inMore = !!rowEls[cat];
      moreTile.classList.toggle("active", inMore);
      moreName.textContent = inMore ? shortLabel(rowEls[cat]) : "More";
      moreSub.textContent = inMore ? "Selected" : moreCount + " categories";
    }
    if (clearLink) {
      var filtered = cat !== "all";
      clearLink.textContent = filtered ? "Clear filter \u2715" : "All items";
      clearLink.classList.toggle("on", filtered);
    }
  }

  function shortLabel(rowEl) {
    var t = (rowEl.getAttribute("data-label") || "").trim();
    return t.length > 16 ? t.slice(0, 15) + "\u2026" : t;
  }

  function buildCategories() {
    var orig = document.getElementById("category-chips");
    if (!orig || !orig.children.length) return false;

    var old = document.getElementById("hc-sec");
    if (old) old.remove();
    tileEls = {}; rowEls = {};

    // read the existing category buttons
    var items = [];
    Array.prototype.forEach.call(orig.children, function (el) {
      var iEl = el.querySelector("i");
      var text = (el.textContent || "").replace(/\s+/g, " ").trim().replace(/^[^A-Za-z0-9]+/, "");
      var cat = el.getAttribute("data-cat");
      items.push({
        cat: cat,
        href: el.getAttribute("href"),
        icon: iEl ? iEl.className : "fa-solid fa-tag",
        label: text || "Category"
      });
    });
    if (!items.length) return false;

    var tileCats = TILES.map(function (t) { return t.cat; });

    var sec = document.createElement("div");
    sec.id = "hc-sec";
    sec.className = "hc-sec";

    // heading
    var head = document.createElement("div");
    head.className = "hc-sec-head";
    head.innerHTML = '<div><div class="hc-sec-line"></div><div class="hc-sec-title">Shop by Category</div></div>';
    clearLink = document.createElement("button");
    clearLink.type = "button";
    clearLink.className = "hc-sec-link";
    clearLink.textContent = "All items";
    clearLink.addEventListener("click", function () { pick("all"); closeList(); });
    head.appendChild(clearLink);
    sec.appendChild(head);

    // the grid
    var grid = document.createElement("div");
    grid.className = "hc-grid";
    sec.appendChild(grid);

    TILES.forEach(function (t) {
      var exists = items.some(function (it) { return it.cat === t.cat; });
      if (!exists) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "hc-tile";
      b.style.background = "linear-gradient(135deg," + t.c1 + "," + t.c2 + ")";
      b.innerHTML =
        '<span class="hc-fallback"><i class="' + t.icon + '"></i></span>' +
        '<img class="hc-img" alt="" loading="lazy" src="' + t.photo + '">' +
        '<span class="hc-shade"></span>' +
        '<span class="hc-name"></span>' +
        '<span class="hc-check"><i class="fa-solid fa-check"></i></span>';
      b.querySelector(".hc-name").textContent = t.name;
      // if the photo is not uploaded yet, hide the broken picture and keep the coloured tile
      b.querySelector(".hc-img").addEventListener("error", function () { this.style.display = "none"; });
      b.addEventListener("click", function () {
        closeList();
        // tapping the selected tile again clears the filter
        pick(activeCat() === t.cat ? "all" : t.cat);
      });
      tileEls[t.cat] = b;
      grid.appendChild(b);
    });

    // the More card
    var rest = items.filter(function (it) { return it.cat !== "all" && tileCats.indexOf(it.cat) === -1; });
    moreCount = rest.length;

    moreTile = document.createElement("button");
    moreTile.type = "button";
    moreTile.className = "hc-tile hc-more";
    moreTile.innerHTML =
      '<span class="hc-more-in">' +
        '<span class="hc-more-ic"><i class="fa-solid fa-table-cells-large"></i></span>' +
        '<span class="hc-more-name">More</span>' +
        '<span class="hc-more-sub"></span>' +
      '</span>';
    moreName = moreTile.querySelector(".hc-more-name");
    moreSub = moreTile.querySelector(".hc-more-sub");
    moreTile.addEventListener("click", function () { moreList.classList.toggle("open"); });
    grid.appendChild(moreTile);

    // the dropdown list (no photos)
    moreList = document.createElement("div");
    moreList.className = "hc-list";
    rest.forEach(function (it) {
      var row;
      if (it.href) {
        row = document.createElement("a");
        row.href = it.href;
      } else {
        row = document.createElement("button");
        row.type = "button";
        row.addEventListener("click", function () { closeList(); pick(it.cat); });
        rowEls[it.cat] = row;
      }
      row.className = "hc-row";
      row.setAttribute("data-label", it.label);
      row.innerHTML = '<span class="ic"><i class="' + it.icon + '"></i></span><span class="lbl"></span><span class="go"><i class="fa-solid fa-chevron-right"></i></span>';
      row.querySelector(".lbl").textContent = it.label;
      moreList.appendChild(row);
    });
    sec.appendChild(moreList);

    orig.parentNode.insertBefore(sec, orig);
    orig.style.display = "none";   // hide the old row only now that the new one exists

    if (!observersSet && window.MutationObserver) {
      observersSet = true;
      // keep the highlighted tile in step with the real selection
      new MutationObserver(sync).observe(orig, { attributes: true, subtree: true, attributeFilter: ["class"] });
      // if the page redraws its categories, redraw ours too
      new MutationObserver(function () {
        clearTimeout(rebuildTimer);
        rebuildTimer = setTimeout(buildCategories, 150);
      }).observe(orig, { childList: true });
      // tapping anywhere else closes the dropdown
      document.addEventListener("click", function (e) {
        if (!moreList || !moreList.classList.contains("open")) return;
        if (moreList.contains(e.target) || (moreTile && moreTile.contains(e.target))) return;
        closeList();
      });
    }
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
      if (el === chips || el.id === "hc-panel" || el.id === "hc-sec") return;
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
    var okCats = document.getElementById("hc-sec") ? true : buildCategories();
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
