// Campally: Campus Events page
const SUPABASE_URL = "https://mhshjusbtrkkkktymiyg.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_0_s-ISa-wqGxAVm7tYeXBg_BgErqzS4";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = (id) => document.getElementById(id);

// key must match the allowed list in the database
const CATEGORIES = [
  { key: "party",    label: "Party",    icon: "fa-champagne-glasses", c: "#DB2777", bg: "#FDF2F8" },
  { key: "concert",  label: "Concert",  icon: "fa-music",             c: "#7C3AED", bg: "#F5F3FF" },
  { key: "sports",   label: "Sports",   icon: "fa-futbol",            c: "#059669", bg: "#ECFDF5" },
  { key: "academic", label: "Academic", icon: "fa-graduation-cap",    c: "#2563EB", bg: "#EFF6FF" },
  { key: "faith",    label: "Faith",    icon: "fa-hands-praying",     c: "#D97706", bg: "#FFFBEB" },
  { key: "meetup",   label: "Meetup",   icon: "fa-users",             c: "#0891B2", bg: "#ECFEFF" },
  { key: "other",    label: "Other",    icon: "fa-ellipsis",          c: "#E8553D", bg: "#FDF1EE" }
];
function catInfo(key) { return CATEGORIES.find((c) => c.key === key) || CATEGORIES[CATEGORIES.length - 1]; }

let allEvents = [];
let counts = {};          // event id -> number going
let mine = new Set();     // event ids I'm going to
let me = null;            // my user id
let myCampusId = null;
let showAllCampuses = false;
let activeCat = "all";

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg, type) {
  if (window.showToast) window.showToast(msg, type || "info");
  else alert(msg);
}
function fmtDay(d) { return d.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" }); }
function fmtTime(d) { return d.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" }); }

function buildChips() {
  const bar = $("ev-chips");
  let html = '<button class="category-chip active" data-cat="all">🎉 All Events</button>';
  CATEGORIES.forEach((c) => {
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
  $("ev-cat").innerHTML = CATEGORIES.map((c) => `<option value="${c.key}">${c.label}</option>`).join("");
}

function renderCampusLine() {
  const el = $("ev-campus");
  if (!myCampusId) { el.innerHTML = ""; return; }
  el.innerHTML = showAllCampuses
    ? 'Showing all campuses · <a id="ev-toggle">Show only my campus</a>'
    : 'Showing your campus · <a id="ev-toggle">Show all campuses</a>';
  $("ev-toggle").addEventListener("click", () => {
    showAllCampuses = !showAllCampuses;
    renderCampusLine();
    render();
  });
}

function render() {
  const box = $("ev-list");
  let list = allEvents.slice();
  if (myCampusId && !showAllCampuses) list = list.filter((e) => e.campus_id === myCampusId);
  if (activeCat !== "all") list = list.filter((e) => e.category === activeCat);

  if (!list.length) {
    box.innerHTML = '<div class="ev-empty">No upcoming events here yet.<br>Planning something? Tap <b>Post an event</b> and let your campus know.</div>';
    return;
  }

  box.innerHTML = list.map((e) => {
    const d = new Date(e.event_date);
    const cat = catInfo(e.category);
    const p = e.profiles || {};
    const going = counts[e.id] || 0;
    const on = mine.has(e.id);
    const isMine = me && e.organizer_id === me;
    const goingText = going === 0 ? "Be the first to go" : going === 1 ? "1 student is going" : going + " students are going";
    // only show flyers that came from Campally's own storage
    const flyerOk = e.flyer_url && e.flyer_url.indexOf(SUPABASE_URL + "/storage/") === 0;
    return `<div class="ev-card" style="--ev-c:${cat.c}; --ev-bg:${cat.bg};">
      <div class="ev-top">
        <div class="ev-date"><b>${d.getDate()}</b><span>${d.toLocaleDateString("en-NG", { month: "short" })}</span></div>
        <div class="ev-body">
          <span class="ev-tag"><i class="fa-solid ${cat.icon}"></i> ${cat.label}</span>
          <div class="ev-title">${esc(e.title)}</div>
          <div class="ev-meta">
            <div><i class="fa-regular fa-clock"></i>${fmtDay(d)} · ${fmtTime(d)}</div>
            <div><i class="fa-solid fa-location-dot"></i>${esc(e.venue)}</div>
          </div>
        </div>
      </div>
      ${flyerOk ? `<img class="ev-flyer" src="${esc(e.flyer_url)}" alt="Flyer for ${esc(e.title)}" loading="lazy">` : ""}
      ${e.description ? `<div class="ev-desc">${esc(e.description)}</div>` : ""}
      <div class="ev-by">Posted by ${esc(p.full_name || "a student")}${p.hall ? " · " + esc(p.hall) : ""}</div>
      <div class="ev-foot">
        <div class="ev-going-count">${goingText}</div>
        <button class="ev-share" data-share="${esc(e.id)}" aria-label="Share on WhatsApp"><i class="fa-brands fa-whatsapp"></i></button>
        <button class="ev-go ${on ? "on" : ""}" data-go="${esc(e.id)}">${on ? "✓ I'm going" : "I'm going"}</button>
      </div>
      ${isMine ? `<button class="ev-cancel" data-cancel="${esc(e.id)}"><i class="fa-solid fa-ban"></i> Cancel my event</button>` : ""}
    </div>`;
  }).join("");

  box.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => toggleGoing(b.getAttribute("data-go"))));
  box.querySelectorAll("[data-share]").forEach((b) => b.addEventListener("click", () => shareEvent(b.getAttribute("data-share"))));
  box.querySelectorAll("[data-cancel]").forEach((b) => b.addEventListener("click", () => cancelEvent(b.getAttribute("data-cancel"))));
}

async function toggleGoing(id) {
  if (!me) {
    toast("Log in to say you're going.", "info");
    setTimeout(() => { location.href = "login.html"; }, 1200);
    return;
  }
  const was = mine.has(id);
  // show the change instantly, then save it
  if (was) { mine.delete(id); counts[id] = Math.max(0, (counts[id] || 1) - 1); }
  else { mine.add(id); counts[id] = (counts[id] || 0) + 1; }
  render();

  const res = was
    ? await supabase.from("event_rsvps").delete().eq("event_id", id).eq("user_id", me)
    : await supabase.from("event_rsvps").insert({ event_id: id, user_id: me });

  if (res.error) {
    // undo if it failed
    if (was) { mine.add(id); counts[id] = (counts[id] || 0) + 1; }
    else { mine.delete(id); counts[id] = Math.max(0, (counts[id] || 1) - 1); }
    render();
    toast(window.UI ? UI.friendly(res.error) : res.error.message, "error");
  }
}

function shareEvent(id) {
  const e = allEvents.find((x) => String(x.id) === String(id));
  if (!e) return;
  const d = new Date(e.event_date);
  const text = `🎉 ${e.title}\n📅 ${fmtDay(d)}, ${fmtTime(d)}\n📍 ${e.venue}\n\nSee more campus events on Campally: https://campally.com.ng/events.html`;
  window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
}

function cancelEvent(id) {
  const run = async () => {
    const { error } = await supabase.from("events").update({ status: "cancelled" }).eq("id", id).eq("organizer_id", me);
    if (error) { toast(window.UI ? UI.friendly(error) : error.message, "error"); return; }
    toast("Your event has been cancelled.", "success");
    await loadEvents();
  };
  if (window.showConfirm) window.showConfirm("Cancel this event?", "Students will no longer see it.", run);
  else run();
}

// ---------- Flyer picture ----------
// Shrink the flyer so it uploads fast on mobile data
function shrinkImage(file) {
  return new Promise(function (resolve) {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = function () {
      const scale = Math.min(1, 1200 / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(function (blob) {
        URL.revokeObjectURL(url);
        resolve(blob ? new File([blob], "flyer.jpg", { type: "image/jpeg" }) : null);
      }, "image/jpeg", 0.8);
    };
    img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}

// Upload the flyer into the student's own folder and return its public link
async function uploadFlyer(file) {
  const small = await shrinkImage(file);
  if (!small) return { error: "That picture could not be read. Try another one." };
  const path = me + "/event-" + Date.now() + ".jpg";
  const up = await supabase.storage.from("listing-images").upload(path, small, { contentType: "image/jpeg" });
  if (up.error) return { error: up.error.message };
  const pub = supabase.storage.from("listing-images").getPublicUrl(path);
  return { url: pub.data.publicUrl };
}

// ---------- Post an event ----------
function openPost() {
  if (!me) {
    toast("Log in to post an event.", "info");
    setTimeout(() => { location.href = "login.html"; }, 1200);
    return;
  }
  // earliest time you can pick = now
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  $("ev-when").min = now.toISOString().slice(0, 16);
  $("ev-modal").style.display = "flex";
}
function closePost() { $("ev-modal").style.display = "none"; }

async function savePost() {
  const title = $("ev-title").value.trim();
  const venue = $("ev-venue").value.trim();
  const whenVal = $("ev-when").value;
  const desc = $("ev-desc").value.trim();
  const category = $("ev-cat").value;

  if (title.length < 3) { toast("Please give your event a name (at least 3 letters).", "error"); return; }
  if (!whenVal) { toast("Please pick the date and time.", "error"); return; }
  const when = new Date(whenVal);
  if (isNaN(when.getTime()) || when.getTime() <= Date.now()) { toast("The event time must be in the future.", "error"); return; }
  if (venue.length < 2) { toast("Please say where it will hold.", "error"); return; }

  const done = window.UI ? UI.busy($("ev-save"), "Posting...") : function () {};

  let flyerUrl = null;
  const flyerFile = $("ev-flyer").files && $("ev-flyer").files[0];
  if (flyerFile) {
    const up = await uploadFlyer(flyerFile);
    if (up.error) { done(); toast(up.error, "error"); return; }
    flyerUrl = up.url;
  }

  const { error } = await supabase.from("events").insert({
    organizer_id: me,
    campus_id: myCampusId,
    title: title,
    category: category,
    event_date: when.toISOString(),
    venue: venue,
    description: desc || null,
    flyer_url: flyerUrl
  });
  done();

  if (error) { toast(window.UI ? UI.friendly(error) : error.message, "error"); return; }

  $("ev-title").value = ""; $("ev-venue").value = ""; $("ev-when").value = ""; $("ev-desc").value = ""; $("ev-flyer").value = "";
  closePost();
  toast("Your event is live!", "success");
  await loadEvents();
}

// ---------- Load from the database ----------
async function loadEvents() {
  if (window.UI) UI.skeletonList($("ev-list"), 4);
  const since = new Date(Date.now() - 3 * 3600 * 1000).toISOString();   // keep an event visible for 3 hours after it starts

  const { data, error } = await supabase
    .from("events")
    .select("*, profiles!events_organizer_id_fkey(full_name, hall)")
    .eq("status", "active")
    .gte("event_date", since)
    .order("event_date", { ascending: true });

  if (error) {
    console.warn("Events load error:", error.message);
    $("ev-list").innerHTML = '<div class="ev-empty">Events could not load. Please check your connection and try again.</div>';
    return;
  }
  allEvents = data || [];

  const ids = allEvents.map((e) => e.id);
  counts = {};
  mine = new Set();
  if (ids.length) {
    const c = await supabase.rpc("event_going_counts", { p_event_ids: ids });
    (c.data || []).forEach((r) => { counts[r.event_id] = Number(r.going); });
    if (me) {
      const m = await supabase.from("event_rsvps").select("event_id").eq("user_id", me);
      mine = new Set((m.data || []).map((r) => r.event_id));
    }
  }
  render();
}

async function init() {
  buildChips();
  $("ev-post-btn").addEventListener("click", openPost);
  $("ev-save").addEventListener("click", savePost);
  $("ev-close").addEventListener("click", closePost);
  $("ev-modal").addEventListener("click", (e) => { if (e.target.id === "ev-modal") closePost(); });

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
  await loadEvents();
}

init();
