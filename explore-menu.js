// Campally: "Explore" menu button for the Home top bar
(function () {
  // To turn a "Soon" item on later: change soon:true to soon:false and set its href.
  var ITEMS = [
    { label: "Campus Events",       sub: "Parties, concerts, sports, meetups", icon: "fa-champagne-glasses",         color: "#DB2777", bg: "#FDF2F8", href: "events.html" },
    { label: "Lost & Found",        sub: "ID cards, phones, keys, bags",       icon: "fa-magnifying-glass-location", color: "#059669", bg: "#ECFDF5", href: "lost-found.html" },
    { label: "Graduate Clearance",  sub: "Final-year students sell before leaving", icon: "fa-graduation-cap",      color: "#2563EB", bg: "#EFF6FF", href: "clearance.html" },
    { label: "Friday Flash Market", sub: "Weekly 1 to 3 hour vendor deals",    icon: "fa-bolt",                      color: "#D97706", bg: "#FFFBEB", href: "flash-market.html" },
    { label: "Campus Communities",  sub: "Dance, reading, gaming and more",    icon: "fa-users",                     color: "#7C3AED", bg: "#F5F3FF", soon: true },
    { label: "Seller of the Week",  sub: "Top-rated student sellers",          icon: "fa-trophy",                    color: "#E8553D", bg: "#FDF1EE", soon: true },
    { label: "Hostel Wars",         sub: "Which hostel sells the most?",       icon: "fa-fire",                      color: "#DC2626", bg: "#FEF2F2", soon: true },
    { label: "Weekly Giveaway",     sub: "Win prizes from campus vendors",     icon: "fa-gift",                      color: "#0891B2", bg: "#ECFEFF", soon: true }
  ];

  // Remove the old Home strips if they are still in home.html
  ["events-home-card", "lostfound-home-card"].forEach(function (id) {
    var old = document.getElementById(id);
    if (old) old.remove();
  });

  function closeMenu() {
    var o = document.getElementById("explore-overlay");
    if (o) o.remove();
  }

  function openMenu() {
    if (document.getElementById("explore-overlay")) return;

    var overlay = document.createElement("div");
    overlay.id = "explore-overlay";
    overlay.style.cssText =
      "position:fixed; inset:0; background:rgba(0,0,0,.45); z-index:99990; display:flex; align-items:flex-end; justify-content:center;";
    overlay.addEventListener("click", function (e) { if (e.target === overlay) closeMenu(); });

    var sheet = document.createElement("div");
    sheet.style.cssText =
      "background:#fff; width:100%; max-width:520px; max-height:85vh; overflow-y:auto; border-radius:20px 20px 0 0; padding:18px 18px 28px; box-sizing:border-box;";

    var html =
      '<div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">' +
        '<div style="font-size:17px; font-weight:800; color:#1E1B4B;">Explore Campally</div>' +
        '<button id="explore-x" type="button" aria-label="Close" style="border:0; background:#F5F3EE; width:34px; height:34px; border-radius:50%; font-size:15px; color:#555; cursor:pointer;"><i class="fa-solid fa-xmark"></i></button>' +
      '</div>' +
      '<div style="font-size:12px; color:#777; margin-bottom:12px;">More things to do on your campus</div>';

    ITEMS.forEach(function (it, i) {
      var iconBox =
        '<span style="width:44px; height:44px; border-radius:13px; background:' + it.bg + '; color:' + it.color + '; display:flex; align-items:center; justify-content:center; font-size:19px; flex-shrink:0;"><i class="fa-solid ' + it.icon + '"></i></span>';
      var text =
        '<span style="min-width:0; flex:1;">' +
          '<span style="display:block; font-size:14.5px; font-weight:800; color:#2B2B2B;">' + it.label.replace("&", "&amp;") + '</span>' +
          '<span style="display:block; font-size:12px; color:#777; margin-top:1px;">' + it.sub + '</span>' +
        '</span>';
      if (it.soon) {
        html +=
          '<div data-soon="' + i + '" style="display:flex; align-items:center; gap:12px; padding:10px 4px; opacity:.6; cursor:pointer; border-top:1px solid #F0EDE6;">' +
            iconBox + text +
            '<span style="background:#F0EDE6; color:#777; font-size:11px; font-weight:800; padding:4px 10px; border-radius:10px;">Soon</span>' +
          '</div>';
      } else {
        html +=
          '<a href="' + it.href + '" style="display:flex; align-items:center; gap:12px; padding:10px 4px; text-decoration:none; border-top:1px solid #F0EDE6;">' +
            iconBox + text +
            '<span style="color:#B0AAA0; font-size:16px;"><i class="fa-solid fa-chevron-right"></i></span>' +
          '</a>';
      }
    });

    sheet.innerHTML = html;
    overlay.appendChild(sheet);
    document.body.appendChild(overlay);

    document.getElementById("explore-x").addEventListener("click", closeMenu);
    sheet.querySelectorAll("[data-soon]").forEach(function (row) {
      row.addEventListener("click", function () {
        var it = ITEMS[Number(row.getAttribute("data-soon"))];
        if (window.showToast) window.showToast(it.label + " is coming soon. Stay tuned!", "info");
      });
    });
  }

  function addButton() {
    var msg = document.getElementById("msg-link");
    if (!msg || !msg.parentNode) return false;
    if (document.getElementById("explore-btn")) return true;

    var b = document.createElement("button");
    b.id = "explore-btn";
    b.type = "button";
    b.setAttribute("aria-label", "Explore Campally");
    b.style.cssText =
      "display:inline-flex; position:relative; width:40px; height:40px; align-items:center; justify-content:center; " +
      "border-radius:50%; background:#FFF5F3; color:#E8553D; font-size:18px; border:0; padding:0; cursor:pointer;";
    b.innerHTML = '<i class="fa-solid fa-grip"></i>';
    b.addEventListener("click", openMenu);
    msg.parentNode.insertBefore(b, msg);
    return true;
  }

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  if (!addButton()) {
    // the top bar may not be ready yet, so try again briefly
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (addButton() || tries > 20) clearInterval(t);
    }, 150);
  }
})();
