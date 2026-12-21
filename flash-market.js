// Campally: Friday Flash Market page
const SUPABASE_URL = "https://mhshjusbtrkkkktymiyg.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_0_s-ISa-wqGxAVm7tYeXBg_BgErqzS4";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = (id) => document.getElementById(id);

let deals = [];
let me = null;
let myCampusId = null;
let isVerifiedVendor = false;
let isVendorNotVerified = false;
let showAllCampuses = false;

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg, type) {
  if (window.showToast) window.showToast(msg, type || "info");
  else alert(msg);
}
function money(n) { return "₦" + Number(n).toLocaleString(); }

// Nigeria is always UTC+1, so a Friday time typed by a vendor is saved with +01:00
function lagosDate(dateStr, timeStr) { return new Date(dateStr + "T" + timeStr + ":00+01:00"); }

// today's date in Nigerian time as YYYY-MM-DD
function lagosToday() {
  const d = new Date(Date.now() + 3600 * 1000);
  return d.toISOString().slice(0, 10);
}
// the next Friday (or today, if today is Friday) as YYYY-MM-DD
function nextFriday() {
  const d = new Date(lagosToday() + "T00:00:00Z");
  const add = (5 - d.getUTCDay() + 7) % 7;
  d.setUTCDate(d.getUTCDate() + add);
  return d.toISOString().slice(0, 10);
}
function isFridayDate(dateStr) { return new Date(dateStr + "T00:00:00Z").getUTCDay() === 5; }

function human(ms) {
  const mins = Math.max(0, Math.ceil(ms / 60000));
  if (mins < 1) return "less than a minute";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h >= 24) { const d = Math.floor(h / 24); return d + (d === 1 ? " day" : " days"); }
  if (h > 0) return h + "h " + m + "m";
  return m + " min";
}

function renderCampusLine() {
  const el = $("fm-campus");
  if (!myCampusId) { el.innerHTML = ""; return; }
  el.innerHTML = showAllCampuses
    ? 'Showing all campuses · <a id="fm-toggle">Show only my campus</a>'
    : 'Showing your campus · <a id="fm-toggle">Show all campuses</a>';
  $("fm-toggle").addEventListener("click", () => {
    showAllCampuses = !showAllCampuses;
    renderCampusLine();
    render();
  });
}

function renderVendorArea() {
  const box = $("fm-vendor-area");
  if (isVerifiedVendor) {
    box.innerHTML = '<button id="fm-post-btn" class="fm-post-btn"><i class="fa-solid fa-plus"></i> Post a flash deal</button>';
    $("fm-post-btn").addEventListener("click", openPost);
  } else if (isVendorNotVerified) {
    box.innerHTML = '<div class="fm-note">Vendor? <a href="vendor-verify.html">Verify your profile</a> to post flash deals and get the gold badge.</div>';
  } else {
    box.innerHTML = '<div class="fm-note">Run a business on campus? Verified vendors can post deals here every Friday.</div>';
  }
}

function dealCard(d, state) {
  const p = d.profiles || {};
  const mine = me && d.vendor_id === me;
  const start = new Date(d.start_at).getTime();
  const end = new Date(d.end_at).getTime();
  const now = Date.now();
  const off = d.normal_price ? Math.round((1 - Number(d.deal_price) / Number(d.normal_price)) * 100) : 0;
  const photoOk = d.photo_url && d.photo_url.indexOf(SUPABASE_URL + "/storage/") === 0;
  const badge = state === "live"
    ? '<span class="fm-live">LIVE</span><span class="fm-timer">Ends in ' + human(end - now) + "</span>"
    : '<span class="fm-soon">SOON</span><span class="fm-timer">Starts in ' + human(start - now) + "</span>";
  return `<div class="fm-card" style="--fm-c:${state === "live" ? "#DC2626" : "#6366F1"};">
    <div class="fm-top">${badge}</div>
    <div class="fm-title">${esc(d.title)}</div>
    <div class="fm-prices">
      <span class="fm-deal">${money(d.deal_price)}</span>
      ${d.normal_price ? `<span class="fm-was">${money(d.normal_price)}</span>` : ""}
      ${off > 0 ? `<span class="fm-off">${off}% off</span>` : ""}
    </div>
    ${photoOk ? `<img class="fm-photo" src="${esc(d.photo_url)}" alt="${esc(d.title)}" loading="lazy">` : ""}
    ${d.description ? `<div class="fm-desc">${esc(d.description)}</div>` : ""}
    <div class="fm-by"><i class="fa-solid fa-circle-check"></i> ${esc(p.full_name || "Campus vendor")}${p.hall ? " · " + esc(p.hall) : ""}</div>
    <div class="fm-foot">
      ${mine
        ? `<button class="fm-cancel" data-cancel="${esc(d.id)}"><i class="fa-solid fa-ban"></i> Cancel deal</button>`
        : `<button class="fm-order" data-order="${esc(d.id)}"><i class="fa-brands fa-whatsapp"></i> Order on WhatsApp</button>`}
    </div>
  </div>`;
}

function render() {
  const now = Date.now();
  let list = deals.filter((d) => new Date(d.end_at).getTime() > now);
  if (myCampusId && !showAllCampuses) list = list.filter((d) => d.campus_id === myCampusId);

  const live = list.filter((d) => new Date(d.start_at).getTime() <= now);
  const soon = list.filter((d) => new Date(d.start_at).getTime() > now);

  $("fm-live").innerHTML = live.map((d) => dealCard(d, "live")).join("");
  $("fm-soon").innerHTML = soon.map((d) => dealCard(d, "soon")).join("");
  $("fm-live-title").style.display = live.length ? "block" : "none";
  $("fm-soon-title").style.display = soon.length ? "block" : "none";

  const empty = $("fm-empty");
  if (!live.length && !soon.length) {
    const f = nextFriday();
    const isToday = f === lagosToday();
    empty.style.display = "block";
    empty.innerHTML = isToday
      ? "No deals yet today.<br>Check back in a little while, vendors post throughout the day."
      : "No flash deals right now.<br>Come back on <b>Friday</b>, that is when the deals drop. ⚡";
  } else {
    empty.style.display = "none";
  }

  document.querySelectorAll("[data-order]").forEach((b) => b.addEventListener("click", () => order(b.getAttribute("data-order"))));
  document.querySelectorAll("[data-cancel]").forEach((b) => b.addEventListener("click", () => cancelDeal(b.getAttribute("data-cancel"))));
}

function order(id) {
  const d = deals.find((x) => String(x.id) === String(id));
  if (!d) return;
  const p = d.profiles || {};
  let phone = String(p.whatsapp_number || "").replace(/\D/g, "");
  if (!phone) { toast("This vendor has not added a WhatsApp number yet.", "error"); return; }
  if (phone.startsWith("0")) phone = "234" + phone.slice(1);
  const msg = `Hello ${p.full_name || ""}, I saw your Friday Flash Market deal on Campally: "${d.title}" for ${money(d.deal_price)}. I would like to order.`;
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank");
}

function cancelDeal(id) {
  const run = async () => {
    const { error } = await supabase.from("flash_deals").update({ status: "cancelled" }).eq("id", id).eq("vendor_id", me);
    if (error) { toast(window.UI ? UI.friendly(error) : error.message, "error"); return; }
    toast("Your deal has been cancelled.", "success");
    await loadDeals();
  };
  if (window.showConfirm) window.showConfirm("Cancel this deal?", "Students will no longer see it.", run);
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
        resolve(blob ? new File([blob], "deal.jpg", { type: "image/jpeg" }) : null);
      }, "image/jpeg", 0.75);
    };
    img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}
async function uploadPhoto(file) {
  const small = await shrinkImage(file);
  if (!small) return { error: "That picture could not be read. Try another one." };
  const path = me + "/flash-" + Date.now() + ".jpg";
  const up = await supabase.storage.from("listing-images").upload(path, small, { contentType: "image/jpeg" });
  if (up.error) return { error: up.error.message };
  return { url: supabase.storage.from("listing-images").getPublicUrl(path).data.publicUrl };
}

// ---------- Post ----------
function openPost() {
  $("fm-date").min = lagosToday();
  if (!$("fm-date").value) $("fm-date").value = nextFriday();
  $("fm-modal").style.display = "flex";
}
function closePost() { $("fm-modal").style.display = "none"; }

async function savePost() {
  const title = $("fm-title").value.trim();
  const price = $("fm-price").value.trim();
  const was = $("fm-was").value.trim();
  const dateStr = $("fm-date").value;
  const timeStr = $("fm-time").value;
  const hours = Number($("fm-hours").value);
  const desc = $("fm-desc").value.trim();

  if (title.length < 3) { toast("Please say what the deal is (at least 3 letters).", "error"); return; }
  if (price === "" || isNaN(Number(price)) || Number(price) < 0) { toast("Please enter the deal price.", "error"); return; }
  if (was !== "" && Number(was) <= Number(price)) { toast("The normal price must be higher than the deal price.", "error"); return; }
  if (!dateStr) { toast("Please pick a date.", "error"); return; }
  if (!isFridayDate(dateStr)) { toast("Flash deals only run on Fridays. Please pick a Friday.", "error"); return; }
  if (!timeStr) { toast("Please pick the start time.", "error"); return; }

  const startMinutes = Number(timeStr.slice(0, 2)) * 60 + Number(timeStr.slice(3, 5));
  if (startMinutes + hours * 60 > 24 * 60) { toast("The deal must finish before midnight. Start earlier or choose a shorter time.", "error"); return; }

  const start = lagosDate(dateStr, timeStr);
  const end = new Date(start.getTime() + hours * 3600 * 1000);
  if (end.getTime() <= Date.now()) { toast("That time has already passed.", "error"); return; }

  const done = window.UI ? UI.busy($("fm-save"), "Posting...") : function () {};

  let photoUrl = null;
  const file = $("fm-photo").files && $("fm-photo").files[0];
  if (file) {
    const up = await uploadPhoto(file);
    if (up.error) { done(); toast(up.error, "error"); return; }
    photoUrl = up.url;
  }

  const { error } = await supabase.from("flash_deals").insert({
    vendor_id: me,
    campus_id: myCampusId,
    title: title,
    description: desc || null,
    deal_price: Number(price),
    normal_price: was === "" ? null : Number(was),
    photo_url: photoUrl,
    start_at: start.toISOString(),
    end_at: end.toISOString()
  });
  done();

  if (error) {
    const m = String(error.message || "");
    if (m.indexOf("row-level security") > -1) toast("Only verified vendors can post flash deals.", "error");
    else toast(window.UI ? UI.friendly(error) : m, "error");
    return;
  }

  $("fm-title").value = ""; $("fm-price").value = ""; $("fm-was").value = ""; $("fm-desc").value = ""; $("fm-photo").value = "";
  closePost();
  toast("Your deal is scheduled!", "success");
  await loadDeals();
}

// ---------- Load ----------
async function loadDeals() {
  if (window.UI) UI.skeletonList($("fm-live"), 3);
  const { data, error } = await supabase
    .from("flash_deals")
    .select("*, profiles!flash_deals_vendor_id_fkey(full_name, hall, whatsapp_number)")
    .eq("status", "active")
    .gt("end_at", new Date().toISOString())
    .order("start_at", { ascending: true });

  if (error) {
    console.warn("Flash market load error:", error.message);
    $("fm-live").innerHTML = "";
    $("fm-empty").style.display = "block";
    $("fm-empty").innerHTML = "Friday Flash Market is being set up. Please check back in a moment.";
    return;
  }
  deals = data || [];
  render();
}

async function init() {
  $("fm-save").addEventListener("click", savePost);
  $("fm-close").addEventListener("click", closePost);
  $("fm-modal").addEventListener("click", (e) => { if (e.target.id === "fm-modal") closePost(); });

  try {
    const { data } = await supabase.auth.getSession();
    const user = data && data.session && data.session.user;
    if (user) {
      me = user.id;
      const res = await supabase.from("profiles").select("campus_id, account_type, is_vendor_verified").eq("id", user.id).single();
      if (res.data) {
        if (res.data.campus_id) myCampusId = res.data.campus_id;
        isVerifiedVendor = res.data.account_type === "vendor" && res.data.is_vendor_verified === true;
        isVendorNotVerified = res.data.account_type === "vendor" && !isVerifiedVendor;
      }
    }
  } catch (e) {}
  renderVendorArea();
  renderCampusLine();
  await loadDeals();

  // keep the countdowns fresh, and remove deals the moment they end
  setInterval(render, 30000);
}

init();
