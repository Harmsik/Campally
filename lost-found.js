// Campally: Lost & Found page
const SUPABASE_URL = "https://mhshjusbtrkkkktymiyg.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_0_s-ISa-wqGxAVm7tYeXBg_BgErqzS4";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = (id) => document.getElementById(id);

// keys must match the allowed list in the database
const CATS = [
  { key: "id_card",     label: "ID card",     icon: "fa-id-card" },
  { key: "phone",       label: "Phone",       icon: "fa-mobile-screen" },
  { key: "keys",        label: "Keys",        icon: "fa-key" },
  { key: "bag",         label: "Bag",         icon: "fa-bag-shopping" },
  { key: "wallet",      label: "Wallet",      icon: "fa-wallet" },
  { key: "electronics", label: "Electronics", icon: "fa-headphones" },
  { key: "clothing",    label: "Clothing",    icon: "fa-shirt" },
  { key: "books",       label: "Books",       icon: "fa-book" },
  { key: "other",       label: "Other",       icon: "fa-box" }
];
function catInfo(k) { return CATS.find((c) => c.key === k) || CATS[CATS.length - 1]; }

let items = [];
let me = null;
let myCampusId = null;
let showAllCampuses = false;
let tab = "all";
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
function fmtDate(str) {
  const d = new Date(str + "T00:00:00");
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" });
}

function renderCampusLine() {
  const el = $("lf-campus");
  if (!myCampusId) { el.innerHTML = ""; return; }
  el.innerHTML = showAllCampuses
    ? 'Showing all campuses · <a id="lf-toggle">Show only my campus</a>'
    : 'Showing your campus · <a id="lf-toggle">Show all campuses</a>';
  $("lf-toggle").addEventListener("click", () => {
    showAllCampuses = !showAllCampuses;
    renderCampusLine();
    render();
  });
}

function render() {
  const box = $("lf-list");
  let list = items.slice();
  if (myCampusId && !showAllCampuses) list = list.filter((i) => i.campus_id === myCampusId);
  if (tab !== "all") list = list.filter((i) => i.kind === tab);
  if (searchText) {
    const q = searchText.toLowerCase();
    list = list.filter((i) =>
      `${i.title} ${i.description || ""} ${i.location_text} ${catInfo(i.category).label}`.toLowerCase().includes(q));
  }

  if (!list.length) {
    box.innerHTML = '<div class="lf-empty">Nothing here right now.<br>Lost or found something? Tap <b>Post lost or found item</b>.</div>';
    return;
  }

  box.innerHTML = list.map((i) => {
    const isLost = i.kind === "lost";
    const color = isLost ? "#DC2626" : "#059669";
    const cat = catInfo(i.category);
    const p = i.profiles || {};
    const mine = me && i.poster_id === me;
    const photoOk = i.photo_url && i.photo_url.indexOf(SUPABASE_URL + "/storage/") === 0;
    return `<div class="lf-card" style="--lf-c:${color};">
      <div class="lf-top">
        <span class="lf-badge">${isLost ? "LOST" : "FOUND"}</span>
        <span class="lf-cat"><i class="fa-solid ${cat.icon}"></i> ${cat.label}</span>
      </div>
      <div class="lf-title">${esc(i.title)}</div>
      <div class="lf-meta">
        <div><i class="fa-solid fa-location-dot"></i>${esc(i.location_text)}</div>
        <div><i class="fa-regular fa-calendar"></i>${fmtDate(i.item_date)}</div>
      </div>
      ${photoOk ? `<img class="lf-photo" src="${esc(i.photo_url)}" alt="${esc(i.title)}" loading="lazy">` : ""}
      ${i.description ? `<div class="lf-desc">${esc(i.description)}</div>` : ""}
      <div class="lf-by">Posted by ${esc(p.full_name || "a student")}${p.hall ? " · " + esc(p.hall) : ""}</div>
      <div class="lf-foot">
        ${mine
          ? `<button class="lf-done" data-done="${esc(i.id)}"><i class="fa-solid fa-circle-check"></i> ${isLost ? "I got it back" : "Returned to owner"}</button>`
          : `<button class="lf-contact" data-contact="${esc(i.id)}"><i class="fa-brands fa-whatsapp"></i> ${isLost ? "I may have seen it" : "This is mine"}</button>`}
      </div>
    </div>`;
  }).join("");

  box.querySelectorAll("[data-contact]").forEach((b) => b.addEventListener("click", () => contact(b.getAttribute("data-contact"))));
  box.querySelectorAll("[data-done]").forEach((b) => b.addEventListener("click", () => markDone(b.getAttribute("data-done"))));
}

function contact(id) {
  const i = items.find((x) => String(x.id) === String(id));
  if (!i) return;
  const p = i.profiles || {};
  let phone = String(p.whatsapp_number || "").replace(/\D/g, "");
  if (!phone) { toast("This student has not added a WhatsApp number yet.", "error"); return; }
  if (phone.startsWith("0")) phone = "234" + phone.slice(1);
  const msg = i.kind === "lost"
    ? `Hello ${p.full_name || ""}, I saw your post on Campally about the lost "${i.title}". I may have seen it.`
    : `Hello ${p.full_name || ""}, I saw your post on Campally about the found "${i.title}". I think it is mine. Here is how I can describe it: `;
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank");
}

function markDone(id) {
  const run = async () => {
    const { error } = await supabase
      .from("lost_found_items")
      .update({ status: "resolved", resolved_at: new Date().toISOString() })
      .eq("id", id).eq("poster_id", me);
    if (error) { toast(window.UI ? UI.friendly(error) : error.message, "error"); return; }
    toast("Great, glad it is sorted!", "success");
    await loadItems();
  };
  if (window.showConfirm) window.showConfirm("All sorted?", "This will remove the post from Lost & Found.", run);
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
  const path = me + "/lostfound-" + Date.now() + ".jpg";
  const up = await supabase.storage.from("listing-images").upload(path, small, { contentType: "image/jpeg" });
  if (up.error) return { error: up.error.message };
  return { url: supabase.storage.from("listing-images").getPublicUrl(path).data.publicUrl };
}

// ---------- Post ----------
function openPost() {
  if (!me) {
    toast("Log in to post an item.", "info");
    setTimeout(() => { location.href = "login.html"; }, 1200);
    return;
  }
  $("lf-date").max = todayStr();
  if (!$("lf-date").value) $("lf-date").value = todayStr();
  $("lf-modal").style.display = "flex";
}
function closePost() { $("lf-modal").style.display = "none"; }

async function savePost() {
  const kind = $("lf-kind").value;
  const title = $("lf-title").value.trim();
  const where = $("lf-where").value.trim();
  const dateVal = $("lf-date").value;
  const desc = $("lf-desc").value.trim();
  const category = $("lf-cat").value;

  if (title.length < 3) { toast("Please say what the item is (at least 3 letters).", "error"); return; }
  if (where.length < 2) { toast("Please say where it was lost or found.", "error"); return; }
  if (!dateVal) { toast("Please pick the date.", "error"); return; }
  if (dateVal > todayStr()) { toast("The date cannot be in the future.", "error"); return; }

  const done = window.UI ? UI.busy($("lf-save"), "Posting...") : function () {};

  let photoUrl = null;
  const file = $("lf-photo").files && $("lf-photo").files[0];
  if (file) {
    const up = await uploadPhoto(file);
    if (up.error) { done(); toast(up.error, "error"); return; }
    photoUrl = up.url;
  }

  const { error } = await supabase.from("lost_found_items").insert({
    poster_id: me,
    campus_id: myCampusId,
    kind: kind,
    title: title,
    category: category,
    description: desc || null,
    location_text: where,
    item_date: dateVal,
    photo_url: photoUrl
  });
  done();

  if (error) { toast(window.UI ? UI.friendly(error) : error.message, "error"); return; }

  $("lf-title").value = ""; $("lf-where").value = ""; $("lf-desc").value = ""; $("lf-photo").value = "";
  closePost();
  toast("Posted. Hope it finds its way home!", "success");
  await loadItems();
}

// ---------- Load ----------
async function loadItems() {
  if (window.UI) UI.skeletonList($("lf-list"), 4);
  const since = new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString();   // show the last 60 days

  const { data, error } = await supabase
    .from("lost_found_items")
    .select("*, profiles!lost_found_items_poster_id_fkey(full_name, hall, whatsapp_number)")
    .eq("status", "open")
    .gte("created_at", since)
    .order("created_at", { ascending: false });

  if (error) {
    console.warn("Lost & Found load error:", error.message);
    $("lf-list").innerHTML = '<div class="lf-empty">Lost &amp; Found is being set up. Please check back in a moment.</div>';
    return;
  }
  items = data || [];
  render();
}

async function init() {
  $("lf-cat").innerHTML = CATS.map((c) => `<option value="${c.key}">${c.label}</option>`).join("");
  $("lf-post-btn").addEventListener("click", openPost);
  $("lf-save").addEventListener("click", savePost);
  $("lf-close").addEventListener("click", closePost);
  $("lf-modal").addEventListener("click", (e) => { if (e.target.id === "lf-modal") closePost(); });
  $("lf-search").addEventListener("input", (e) => { searchText = e.target.value.trim(); render(); });
  document.querySelectorAll(".lf-tab").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".lf-tab").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      tab = b.getAttribute("data-tab");
      render();
    });
  });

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
