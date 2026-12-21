// Campally: Graduate Clearance page
const SUPABASE_URL = "https://mhshjusbtrkkkktymiyg.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_0_s-ISa-wqGxAVm7tYeXBg_BgErqzS4";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = (id) => document.getElementById(id);

// keys must match the allowed list in the database
const CATS = [
  { key: "bedding",    label: "Bedding",     icon: "fa-bed",            c: "#7C3AED", bg: "#F5F3FF" },
  { key: "appliances", label: "Appliances",  icon: "fa-plug",           c: "#2563EB", bg: "#EFF6FF" },
  { key: "kitchen",    label: "Kitchen",     icon: "fa-utensils",       c: "#D97706", bg: "#FFFBEB" },
  { key: "furniture",  label: "Furniture",   icon: "fa-chair",          c: "#059669", bg: "#ECFDF5" },
  { key: "books",      label: "Books",       icon: "fa-book",           c: "#0891B2", bg: "#ECFEFF" },
  { key: "electronics",label: "Electronics", icon: "fa-headphones",     c: "#DB2777", bg: "#FDF2F8" },
  { key: "clothing",   label: "Clothing",    icon: "fa-shirt",          c: "#4D7C0F", bg: "#F7FEE7" },
  { key: "other",      label: "Other",       icon: "fa-box",            c: "#E8553D", bg: "#FDF1EE" }
];
const CONDS = { like_new: "Like new", good: "Good", fair: "Fair" };
function catInfo(k) { return CATS.find((c) => c.key === k) || CATS[CATS.length - 1]; }

let items = [];
let me = null;
let myCampusId = null;
let showAllCampuses = false;
let activeCat = "all";
let searchText = "";

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg, type) {
  if (window.showToast) window.showToast(msg, type || "info");
  else alert(msg);
}
function todayStr() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}
// how many days until the leaving date (0 = today)
function daysLeft(dateStr) {
  const a = new Date(todayStr() + "T00:00:00");
  const b = new Date(dateStr + "T00:00:00");
  return Math.round((b - a) / 86400000);
}
function leaveText(n) {
  if (n <= 0) return "Leaving today";
  if (n === 1) return "Leaving tomorrow";
  return "Leaving in " + n + " days";
}

function buildChips() {
  const bar = $("cl-chips");
  let html = '<button class="category-chip active" data-cat="all">🎓 All Items</button>';
  CATS.forEach((c) => {
    html += `<button class="category-chip" data-cat="${c.key}"><i class="fa-solid ${c.icon}"></i> ${c.label}</button>`;
  });
  bar.innerHTML = html;
  bar.querySelectorAll(".category-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      bar.querySelectorAll(".category-chip").forEach((x) => x.classList.remove("active"));
      chip.classList.add("active");
      activeCat = chip.getAttribute("data-cat");
      render();
    });
  });
  $("cl-cat").innerHTML = CATS.map((c) => `<option value="${c.key}">${c.label}</option>`).join("");
}

function renderCampusLine() {
  const el = $("cl-campus");
  if (!myCampusId) { el.innerHTML = ""; return; }
  el.innerHTML = showAllCampuses
    ? 'Showing all campuses · <a id="cl-toggle">Show only my campus</a>'
    : 'Showing your campus · <a id="cl-toggle">Show all campuses</a>';
  $("cl-toggle").addEventListener("click", () => {
    showAllCampuses = !showAllCampuses;
    renderCampusLine();
    render();
  });
}

function render() {
  const box = $("cl-list");
  let list = items.slice();
  if (myCampusId && !showAllCampuses) list = list.filter((i) => i.campus_id === myCampusId);
  if (activeCat !== "all") list = list.filter((i) => i.category === activeCat);
  if (searchText) {
    const q = searchText.toLowerCase();
    list = list.filter((i) => `${i.title} ${i.description || ""} ${i.pickup_location}`.toLowerCase().includes(q));
  }

  if (!list.length) {
    box.innerHTML = '<div class="cl-empty">Nothing here yet.<br>Leaving campus soon? Tap <b>I\'m leaving, sell my things</b>.</div>';
    return;
  }

  box.innerHTML = list.map((i) => {
    const cat = catInfo(i.category);
    const p = i.profiles || {};
    const mine = me && i.seller_id === me;
    const n = daysLeft(i.available_until);
    const price = (i.price === null || i.price === undefined || i.price === "")
      ? "Free / make an offer"
      : "₦" + Number(i.price).toLocaleString();
    const photoOk = i.photo_url && i.photo_url.indexOf(SUPABASE_URL + "/storage/") === 0;
    return `<div class="cl-card" style="--cl-c:${cat.c}; --cl-bg:${cat.bg};">
      <div class="cl-top">
        <span class="cl-tag"><i class="fa-solid ${cat.icon}"></i> ${cat.label}</span>
        <span class="cl-cond">${esc(CONDS[i.condition] || "")}</span>
        <span class="cl-leave ${n <= 2 ? "urgent" : ""}">${leaveText(n)}</span>
      </div>
      <div class="cl-title">${esc(i.title)}</div>
      <div class="cl-price">${price}</div>
      <div class="cl-meta"><div><i class="fa-solid fa-location-dot"></i>${esc(i.pickup_location)}</div></div>
      ${photoOk ? `<img class="cl-photo" src="${esc(i.photo_url)}" alt="${esc(i.title)}" loading="lazy">` : ""}
      ${i.description ? `<div class="cl-desc">${esc(i.description)}</div>` : ""}
      <div class="cl-by">Sold by ${esc(p.full_name || "a student")}${p.hall ? " · " + esc(p.hall) : ""}</div>
      <div class="cl-foot">
        ${mine
          ? `<button class="cl-sold" data-sold="${esc(i.id)}"><i class="fa-solid fa-circle-check"></i> Mark as sold</button>`
          : `<button class="cl-reserve" data-reserve="${esc(i.id)}"><i class="fa-brands fa-whatsapp"></i> Reserve on WhatsApp</button>`}
      </div>
    </div>`;
  }).join("");

  box.querySelectorAll("[data-reserve]").forEach((b) => b.addEventListener("click", () => reserve(b.getAttribute("data-reserve"))));
  box.querySelectorAll("[data-sold]").forEach((b) => b.addEventListener("click", () => markSold(b.getAttribute("data-sold"))));
}

function reserve(id) {
  const i = items.find((x) => String(x.id) === String(id));
  if (!i) return;
  const p = i.profiles || {};
  let phone = String(p.whatsapp_number || "").replace(/\D/g, "");
  if (!phone) { toast("This student has not added a WhatsApp number yet.", "error"); return; }
  if (phone.startsWith("0")) phone = "234" + phone.slice(1);
  const msg = `Hello ${p.full_name || ""}, I saw your "${i.title}" in Graduate Clearance on Campally. Is it still available? I would like to reserve it.`;
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank");
}

function markSold(id) {
  const run = async () => {
    const { error } = await supabase
      .from("clearance_items")
      .update({ status: "sold", sold_at: new Date().toISOString() })
      .eq("id", id).eq("seller_id", me);
    if (error) { toast(window.UI ? UI.friendly(error) : error.message, "error"); return; }
    toast("Sold! Congratulations.", "success");
    await loadItems();
  };
  if (window.showConfirm) window.showConfirm("Sold this item?", "It will be removed from Graduate Clearance.", run);
  else run();
}

// ---------- Photo ----------
function shrinkImage(file) {
  return new Promise(function (resolve) {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = function () {
      const scale = Math.min(1, 1000 / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(function (blob) {
        URL.revokeObjectURL(url);
        resolve(blob ? new File([blob], "item.jpg", { type: "image/jpeg" }) : null);
      }, "image/jpeg", 0.75);
    };
    img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}
async function uploadPhoto(file) {
  const small = await shrinkImage(file);
  if (!small) return { error: "That picture could not be read. Try another one." };
  const path = me + "/clearance-" + Date.now() + ".jpg";
  const up = await supabase.storage.from("listing-images").upload(path, small, { contentType: "image/jpeg" });
  if (up.error) return { error: up.error.message };
  return { url: supabase.storage.from("listing-images").getPublicUrl(path).data.publicUrl };
}

// ---------- Post ----------
function openPost() {
  if (!me) {
    toast("Log in to sell your things.", "info");
    setTimeout(() => { location.href = "login.html"; }, 1200);
    return;
  }
  $("cl-until").min = todayStr();
  $("cl-modal").style.display = "flex";
}
function closePost() { $("cl-modal").style.display = "none"; }

async function savePost() {
  const title = $("cl-title").value.trim();
  const where = $("cl-where").value.trim();
  const until = $("cl-until").value;
  const desc = $("cl-desc").value.trim();
  const priceRaw = $("cl-price").value.trim();

  if (title.length < 3) { toast("Please say what you are selling (at least 3 letters).", "error"); return; }
  if (where.length < 2) { toast("Please say where it can be collected.", "error"); return; }
  if (!until) { toast("Please pick the last day you can sell it.", "error"); return; }
  if (until < todayStr()) { toast("That date has already passed.", "error"); return; }
  let price = null;
  if (priceRaw !== "") {
    price = Number(priceRaw);
    if (isNaN(price) || price < 0) { toast("Please enter a valid price.", "error"); return; }
  }

  const done = window.UI ? UI.busy($("cl-save"), "Posting...") : function () {};

  let photoUrl = null;
  const file = $("cl-photo").files && $("cl-photo").files[0];
  if (file) {
    const up = await uploadPhoto(file);
    if (up.error) { done(); toast(up.error, "error"); return; }
    photoUrl = up.url;
  }

  const { error } = await supabase.from("clearance_items").insert({
    seller_id: me,
    campus_id: myCampusId,
    title: title,
    category: $("cl-cat").value,
    condition: $("cl-cond").value,
    price: price,
    description: desc || null,
    pickup_location: where,
    available_until: until,
    photo_url: photoUrl
  });
  done();

  if (error) { toast(window.UI ? UI.friendly(error) : error.message, "error"); return; }

  $("cl-title").value = ""; $("cl-where").value = ""; $("cl-desc").value = ""; $("cl-price").value = ""; $("cl-photo").value = "";
  closePost();
  toast("Your item is live. Good luck!", "success");
  await loadItems();
}

// ---------- Load ----------
async function loadItems() {
  if (window.UI) UI.skeletonList($("cl-list"), 4);

  const { data, error } = await supabase
    .from("clearance_items")
    .select("*, profiles!clearance_items_seller_id_fkey(full_name, hall, whatsapp_number)")
    .eq("status", "available")
    .gte("available_until", todayStr())
    .order("available_until", { ascending: true });

  if (error) {
    console.warn("Clearance load error:", error.message);
    $("cl-list").innerHTML = '<div class="cl-empty">Graduate Clearance is being set up. Please check back in a moment.</div>';
    return;
  }
  items = data || [];
  render();
}

async function init() {
  buildChips();
  $("cl-post-btn").addEventListener("click", openPost);
  $("cl-save").addEventListener("click", savePost);
  $("cl-close").addEventListener("click", closePost);
  $("cl-modal").addEventListener("click", (e) => { if (e.target.id === "cl-modal") closePost(); });
  $("cl-search").addEventListener("input", (e) => { searchText = e.target.value.trim(); render(); });

  try {
    const { data } = await supabase.auth.getSession();
    const user = data && data.session && data.session.user;
    if (user) {
      me = user.id;
      const res = await supabase.from("profiles").select("campus_id").eq("id", user.id).single();
      if (res.data && res.data.campus_id) myCampusId = res.data.campus_id;
    }
  } catch (e) {}
  renderCampusLine();
  await loadItems();
}

init();
