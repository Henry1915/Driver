(function () {
  var $ = function (s, r) { return (r || document).querySelector(s) }, api = BRAPI.call, root = $("#app");
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] }) };
  var money = function (n) { return "GHS " + Number(n || 0).toFixed(2) };
  var QK = "br_driver_queue";
  var S = { screen: "login", tab: "home", driver: null, cfg: { mapCenter: null }, online: false, me: null, reqs: [], trip: null, summary: null, earn: null, period: "today", comm: null, trips: [], profile: null,
    msg: "", offline: false, modal: null, facePurpose: "online", faceMsg: "", faceStatus: null, faceImg: null, setup: { id: "", purpose: "activate", sent: false, dev: null }, queue: loadQ(), pending: null };
  var timers = {}, stream = null, toastT = null;
  var WEBSITE = window.BR_WEBSITE_URL || "/";
  function loadQ() { try { return JSON.parse(localStorage.getItem(QK) || "[]") } catch (e) { return [] } }
  function saveQ() { try { localStorage.setItem(QK, JSON.stringify(S.queue)) } catch (e) {} }
  var IC = { home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', money: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2 0 0 0-2.5-1.5c-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2A2.7 2 0 0 1 9.5 15M12 6v1.5M12 16.5V18"/>', trips: '<path d="M4 6h16M4 12h16M4 18h10"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', back: '<path d="M15 5l-7 7 7 7"/>', phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>' };
  var ic = function (n, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' + (w ? 'width="' + w + '" height="' + w + '"' : "") + '>' + IC[n] + '</svg>' };
  var LOGO = '<span class="logo"><svg viewBox="0 0 96 96"><path d="M48 8c-16 0-28 12-28 27 0 20 28 51 28 51s28-31 28-51C76 20 64 8 48 8z" fill="#fff"/><circle cx="48" cy="35" r="11" fill="#F5B700"/></svg>Best Ride <small style="font-weight:600;opacity:.8">Driver</small></span>';
  function toast(m) { clearTimeout(toastT); var t = $(".toast"); if (t) t.remove(); var d = document.createElement("div"); d.className = "toast"; d.textContent = m; root.appendChild(d); toastT = setTimeout(function () { d.remove() }, 3500) }
  function banner() { var b = $(".banner.bad"), n = S.queue.length; var txt = "Connection lost. Trying to reconnect" + (n ? " (" + n + " update" + (n > 1 ? "s" : "") + " waiting to sync)" : "") + "..."; if (S.offline) { if (!b) { b = document.createElement("div"); b.className = "banner bad"; root.prepend(b) } b.textContent = txt } else if (b) b.remove() }
  async function call(m, p, b) {
    try { var r = await api(m, p, b); if (S.offline) { S.offline = false; banner(); flush() } return r }
    catch (e) { if (e.offline) { S.offline = true; banner() } if (e.status === 401 && S.driver && p.indexOf("/driver-auth") < 0) { out(); toast("Please sign in again.") } throw e }
  }
  function out() { BRAPI.token.set(null); S.driver = null; S.trip = null; S.online = false; stopAll(); go("login") }
  function go(s, o) { S.screen = s; S.msg = ""; if (o) for (var k in o) S[k] = o[k]; render() }
  function stopAll() { for (var k in timers) clearInterval(timers[k]); timers = {}; stopCam() }

  // ---------- views ----------
  function nav() { var t = [["home", "Home", "home"], ["earn", "Earnings", "money"], null, ["trips", "Trips", "trips"], ["me", "Profile", "user"]];
    return '<nav class="nav" aria-label="Main">' + t.map(function (x) { return x ? '<button data-tab="' + x[0] + '"' + (S.tab === x[0] ? ' aria-current="page"' : "") + '>' + ic(x[2]) + x[1] + '</button>' : S.online ? '<button class="fab on" data-tab="home" aria-label="Online">' + ic("home", 26) + '</button>' : '<button class="fab" data-act="goonline" aria-label="Go online">GO</button>' }).join("") + '</nav>' }
  var back = function (to) { return '<button data-go="' + to + '" aria-label="Back" style="width:36px;height:36px;margin-left:-8px;color:#fff">' + ic("back", 26) + '</button>' };
  function remembered() { try { return localStorage.getItem("br_driver_id") || "" } catch (e) { return "" } }
  function V_login() {
    var id = S.setup.id || remembered();
    return '<section class="scr auth"><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i><div class="gtile"><svg viewBox="0 0 96 96"><defs><linearGradient id="gp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E6BE8"/><stop offset="1" stop-color="#4A1FA5"/></linearGradient></defs><path d="M48 8c-16 0-28 12-28 27 0 20 28 51 28 51s28-31 28-51C76 20 64 8 48 8z" fill="url(#gp)"/><circle cx="48" cy="35" r="11" fill="#F5B700"/></svg></div><h1>Welcome back</h1><p class="sub">sign in to continue</p>' +
      '<label class="gin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg><input id="did" aria-label="Driver ID" autocomplete="username" autocapitalize="characters" placeholder="Driver ID (BR-000841)" value="' + E(id) + '"></label>' +
      '<label class="gin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><input id="pw" aria-label="Password" type="password" autocomplete="current-password" placeholder="Password"><button type="button" data-act="eye" aria-label="Show password"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></label>' +
      '<div class="grow"><label><input type="checkbox" id="rm" checked>Remember me</label><button data-act="forgot">Forgot password?</button></div><div class="err" id="er" role="alert">' + E(S.msg) + '</div>' +
      '<button class="gbtn" data-act="login">Login<i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button><button class="gtxt" data-act="activate">First time? Activate your account</button>' +
      '<div class="gnote">Not a Best Ride driver yet? <a href="' + E(WEBSITE) + '">Apply on the Best Ride website</a>. Your Driver ID is issued after your application is approved.</div></section>' }
  function V_setup() {
    var s = S.setup, act = s.purpose === "activate";
    return '<section class="scr auth"><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i><button class="gback" data-go="login" aria-label="Back">' + ic("back", 22) + '</button><div class="gtile" style="margin-top:0"><svg viewBox="0 0 96 96"><defs><linearGradient id="gp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E6BE8"/><stop offset="1" stop-color="#4A1FA5"/></linearGradient></defs><path d="M48 8c-16 0-28 12-28 27 0 20 28 51 28 51s28-31 28-51C76 20 64 8 48 8z" fill="url(#gp)"/><circle cx="48" cy="35" r="11" fill="#F5B700"/></svg></div><h1>' + (act ? "Activate account" : "Reset password") + '</h1><p class="sub">we text a code to your phone on file</p>' +
      '<label class="gin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg><input id="did" aria-label="Driver ID" autocapitalize="characters" placeholder="Driver ID (BR-000841)" value="' + E(s.id) + '"' + (s.sent ? " readonly" : "") + '></label>' +
      (!s.sent ? '<div class="err" id="er" role="alert">' + E(S.msg) + '</div><button class="gbtn" data-act="sendcode">Send code<i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button>' :
        '<p class="small muted center" style="margin:0 0 12px">' + (s.dev ? 'Test code: <b>' + E(s.dev) + '</b>' : "If the Driver ID is eligible, a code was sent to your registered phone.") + '</p>' +
        '<label class="gin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg><input id="cd" aria-label="6-digit code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6-digit code"></label>' +
        '<label class="gin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><input id="np" aria-label="New password" type="password" autocomplete="new-password" placeholder="New password"><button type="button" data-act="eye" aria-label="Show password"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></label><ul class="pw" id="pwr"></ul><div class="err" id="er" role="alert">' + E(S.msg) + '</div><button class="gbtn" data-act="savepw">Save and sign in<i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button><button class="gtxt" data-act="sendcode">Send a new code</button>') + '</section>' }
  function pwRules(v) { return [["8 or more characters", v.length >= 8], ["An uppercase letter", /[A-Z]/.test(v)], ["A lowercase letter", /[a-z]/.test(v)], ["A number", /\d/.test(v)], ["A special character", /[^A-Za-z0-9]/.test(v)]] }
  function V_face() {
    var st = S.faceStatus, why = S.facePurpose === "due" ? "A quick face check is needed before you can take more trips." : "Take a selfie to go online. This is done every time you go online.";
    var body;
    if (st === "manual_review") body = '<div class="card center"><b>Sent for manual review</b><p class="small muted">Best Ride staff will check your photo. You cannot go online until it is approved. Contact support if this takes too long.</p></div><button class="btn" data-go="home">Back to home</button>';
    else body = '<div class="cam" id="cam">' + (S.faceImg ? '<img alt="Your photo" src="' + S.faceImg + '">' : '<video id="vid" autoplay playsinline muted></video><div class="oval"></div>') + '</div>' +
      '<div class="err" id="er" role="alert">' + E(S.faceMsg) + '</div>' +
      (S.faceImg ? '<button class="btn" data-act="submitface"' + (S.busy ? " disabled" : "") + '>' + (S.busy ? "Checking..." : "Use this photo") + '</button><button class="btn ghost" data-act="retake">Retake</button>' : '<button class="btn" data-act="snap">Take photo</button>' + (window.BR_DEMO ? '<button class="btn alt" style="margin-top:10px" data-act="demophoto">Use a sample photo (preview only)</button>' : "") + '<label class="btn ghost" style="margin-top:10px">Use phone camera app<input type="file" accept="image/*" capture="user" id="ff" hidden></label>');
    return '<section class="scr"><div class="hdr">' + back("home") + '<h1 style="margin-top:8px">Face check</h1><p>' + why + '</p></div><div class="sheet">' + body + '</div></section>' }
  function V_home() {
    var e = S.earn, d = S.driver || {}, pins = S.me ? [{ lat: S.me.lat, lng: S.me.lng, kind: "me" }] : [];
    var top = '<div class="hdr" style="padding-bottom:52px"><div class="row">' + LOGO + '<span class="chip' + (S.online ? " on" : "") + '"><i></i>' + (S.online ? "Online" : "Offline") + '</span></div><h1 style="margin-top:12px">Hi, ' + E((d.name || "driver").split(" ")[0]) + '</h1><p>' + E(d.driverId || "") + '</p></div>';
    var stats = '<div class="qts"><div class="qt t1"><b>' + (e ? money(e.net) : "-") + '</b><span>Earned today</span></div><div class="qt t2"><b>' + (e ? e.rides : "-") + '</b><span>Trips today</span></div><div class="qt t3"><b>' + (S.comm && S.comm.dueTotal > 0 ? money(S.comm.dueTotal) : "None") + '</b><span>Commission due</span></div></div>';
    var ex = S.profile && S.profile.expiring && S.profile.expiring[0], lic = ex ? '<div class="card small" style="margin-bottom:12px;background:#FDE7E4;border-color:#F1B8B0"><b>' + (ex.daysLeft < 0 ? "Your " + E(ex.label.toLowerCase()) + " has expired" : "Your " + E(ex.label.toLowerCase()) + " expires in " + ex.daysLeft + " days") + '</b><p style="margin:4px 0 0">' + (ex.daysLeft < 0 ? "You cannot go online until Best Ride support updates it." : "Contact Best Ride support to update it before " + E(ex.expiry) + ".") + '</p></div>' : "";
    var due = S.comm && S.comm.dueTotal > 0 ? '<button data-tab="earn" class="card small" style="width:100%;text-align:left;margin-bottom:12px;background:#FFF6E0;border-color:#F3DCA0">Commission due: <b>' + money(S.comm.dueTotal) + '</b>. Tap to settle. You can keep driving.</button>' : "";
    var blocked = d.status && d.status !== "active" ? '<div class="banner bad" style="border-radius:12px;margin-bottom:12px">Your account is not active. Reactivate it on the Best Ride website.</div>' : "";
    if (!S.online) return '<section class="scr">' + top + '<div class="sheet">' + lic + blocked + (S.pushOn ? "" : pushCard()) + '<div class="herocard"><span class="small" style="opacity:.85">' + (S.online ? "You are online" : "You are offline") + '</span><h2 style="color:#fff;margin:4px 0 0">Ready to earn today?</h2><p class="small" style="margin:6px 0 0;opacity:.9">A quick face check keeps every ride safe.</p></div>' + stats + due + '<div class="go off" role="button" tabindex="0" data-act="goonline" aria-label="Go online">GO<br>ONLINE</div><p class="center small muted" style="margin-top:20px">A face check is needed every time you go online.</p></div>' + nav() + '</section>';
    var r = S.reqs[0];
    return '<section class="scr"><div class="hdr" style="padding-bottom:20px"><div class="row">' + LOGO + '<span class="chip on"><i></i>Online</span></div></div><div class="mapbox" id="map" style="height:34%;flex:none"></div>' + SOSBTN.replace('class="sos"', 'class="sos low"') + '<div class="sheet" style="margin-top:-18px">' +
      lic + (S.blocked ? '<div class="card" style="background:#FDE7E4;border-color:#F1B8B0"><b>New trips are paused</b><p class="small" style="margin:4px 0 10px">' + E(S.blocked.message) + '</p><button class="btn sm" data-tab="earn">Pay commission</button></div>' : r ? reqCard(r) : '<div class="center" style="padding:14px 0"><div class="pulse" style="width:90px;height:90px;margin:6px auto 14px">' + ic("trips", 34) + '</div><b>Waiting for ride requests</b><p class="small muted" style="margin:4px 0 0">Stay on this screen. You are visible to nearby passengers.</p></div>') + stats + due +
      '<button class="btn ghost sm" data-act="gooffline">Go offline</button></div>' + nav() + '</section>' }
  function reqCard(r) {
    return '<div class="req"><div class="row"><b style="font-size:1.1rem">' + (r.type === "Moto" ? "New delivery request" : "New ride request") + '</b><span class="sp"></span><span class="pill">' + E(r.type === "Moto" ? "Delivery" : r.type) + '</span></div><div class="row" style="margin:12px 0 4px"><div class="stat"><b>' + (r.pickupDistanceKm != null ? r.pickupDistanceKm.toFixed(1) + " km" : "-") + '</b><span>To pickup</span></div><div class="stat"><b>' + (r.distanceKm != null ? r.distanceKm + " km" : "-") + '</b><span>Trip</span></div><div class="stat"><b>' + (r.estimatedFare != null ? money(r.estimatedFare) : "TBC") + '</b><span>Est. fare</span></div></div>' +
      '<div class="small" style="margin:12px 0"><div class="row"><span class="dot g"></span>' + E(r.pickup) + '</div><div class="row" style="margin-top:6px"><span class="dot p"></span>' + E(r.destination) + '</div></div>' + (S.reqs.length > 1 ? '<p class="small muted" style="margin:0 0 8px">' + (S.reqs.length - 1) + ' more nearby</p>' : "") +
      '<div class="row"><button class="btn ghost" style="flex:1" data-act="decline" data-id="' + E(r.id) + '">Decline</button><button class="btn" style="flex:2;margin:0" data-act="accept" data-id="' + E(r.id) + '"' + (S.busy ? " disabled" : "") + '>Accept</button></div><div class="err" id="er" style="margin:8px 0 0">' + E(S.msg) + '</div></div>' }
  var STEP = { assigned: ["Go to pickup", "I have arrived", "arrive"], arrived: ["Waiting for passenger", "Start trip", "start"], started: ["Trip in progress", "Complete trip", "complete"] };
  function stepper(status) {
    var order = ["assigned", "arrived", "started", "completed"], labels = ["Accepted", "At pickup", "On trip", "Completed"], i = Math.max(0, order.indexOf(status));
    return '<ol class="stepper" aria-label="Trip progress">' + labels.map(function (l, k) { return '<li class="' + (k < i ? "done" : k === i ? "now" : "") + '"><i>' + (k < i ? "&#10003;" : "") + '</i><span>' + l + '</span></li>' }).join("") + '</ol>' }
  var SOSBTN = '<button class="sos" data-act="sos" aria-label="Emergency">SOS</button>';
  var chatT = null;
  function bubbles(l) { return l.length ? l.map(function (m) { return '<div class="bub' + (m.from === "driver" ? " me" : "") + '">' + E(m.text) + '<small>' + new Date(m.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + '</small></div>' }).join("") : '<p class="muted center small" style="margin-top:20px">No messages yet.</p>' }
  function V_chat() {
    return '<section class="scr"><div class="hdr" style="padding-bottom:52px"><button data-act="chatback" aria-label="Back" style="width:36px;height:36px;margin-left:-8px;color:#fff">&#8592;</button><h1 style="margin-top:8px">Message passenger</h1></div><div class="sheet" style="margin-top:-24px;display:flex;flex-direction:column"><div class="msgs" id="msgs">' + bubbles(S.chat || []) + '</div><div class="err" id="er" role="alert"></div><div class="chatbar"><input class="in" id="mtx" maxlength="300" placeholder="Type a message" autocomplete="off"><button class="btn" data-act="chatsend">Send</button></div></div></section>' }
  async function loadChat() { if (!S.trip) return; try { var r = await call("GET", "/driver/trips/" + S.trip.id + "/messages"); if (JSON.stringify(r.messages) !== JSON.stringify(S.chat)) { S.chat = r.messages; var el = $("#msgs"); if (el) { el.innerHTML = bubbles(S.chat); el.scrollTop = el.scrollHeight } } } catch (e) {} }
  function V_trip() {
    var t = S.trip, st = STEP[t.status] || STEP.assigned;
    return '<section class="scr"><div class="mapbox map-top" id="map"></div>' + SOSBTN + '<div class="sheet" style="margin-top:-24px"><span class="pill g">' + st[0] + '</span><h2 style="margin-top:8px">' + (t.status === "started" ? E(t.destination) : E(t.pickup)) + '</h2>' + stepper(t.status) +
      '<div class="card small"><div class="row"><span class="dot g"></span>' + E(t.pickup) + '</div><div class="row" style="margin-top:6px"><span class="dot p"></span>' + E(t.destination) + '</div>' + (t.parcel ? '<div style="margin-top:8px"><span class="pill">Delivery</span> <b>' + E(t.parcel.item) + '</b><div class="small">Receiver: ' + E(t.parcel.receiverName) + ' &middot; <a href="tel:' + E(t.parcel.receiverPhone) + '">' + E(t.parcel.receiverPhone) + '</a></div></div>' : '') + '<div class="muted" style="margin-top:8px">' + (t.parcel ? "Sender" : "Passenger") + ': ' + E(t.passengerName || "Passenger") + (t.estimatedFare != null ? ' &middot; Est. ' + money(t.estimatedFare) : "") + ' &middot; ' + E((t.payment && t.payment.method) || "cash") + '</div></div>' +
      (t.parcel && t.status === "started" ? '<div class="card" style="margin-top:10px"><b>Delivery code</b><p class="small muted" style="margin:4px 0 8px">Ask ' + E(t.parcel.receiverName) + ' for the 4-digit code before you hand over the parcel.</p><input class="in" id="dcode" inputmode="numeric" maxlength="4" placeholder="0000" style="text-align:center;font-size:1.4rem;letter-spacing:.4em"></div>' : '') + '<div class="err" id="er" role="alert">' + E(S.msg) + '</div><button class="btn alt sm" data-act="chat">Message ' + (t.parcel ? "sender" : "passenger") + '</button><button class="btn" data-act="step"' + (S.busy ? " disabled" : "") + '>' + st[1] + '</button></div></section>' }
  function V_summary() {
    var t = S.summary, rate = S.comm ? S.comm.rate : null;
    return '<section class="scr"><div class="hdr"><div class="row">' + LOGO + '</div><h1 style="margin-top:12px">Trip completed</h1><p>' + E(t.destination) + '</p></div><div class="sheet">' +
      (t.fare != null ? '<div class="big">' + money(t.payment && t.payment.amountGhs != null ? t.payment.amountGhs : t.fare) + '</div><p class="center muted small">Collect from the passenger (' + E((t.payment && t.payment.method) || "cash") + ')</p>' + (t.payment && t.payment.promoDiscountGhs ? '<p class="center small" style="color:#17803D;margin:0 0 10px">Fare ' + money(t.fare) + ' with a ' + money(t.payment.promoDiscountGhs) + ' promo. Best Ride pays you the promo amount: it is taken off your commission.</p>' : "") + '<div class="card small"><div class="row"><span>Commission' + (rate ? " (" + Math.round(rate * 100) + "%)" : "") + '</span><span class="sp"></span><b>' + (t.commission != null ? money(t.commission) : "-") + '</b></div>' + (t.payment && t.payment.promoDiscountGhs ? '<div class="row" style="margin-top:6px"><span>Promo credit</span><span class="sp"></span><b>-' + money(t.payment.promoDiscountGhs) + '</b></div>' : "") + '<div class="row" style="margin-top:6px"><span>You keep</span><span class="sp"></span><b>' + (t.commission != null ? money(t.fare - t.commission) : "-") + '</b></div></div>' :
        '<div class="card center"><b>Saved on this phone</b><p class="small muted">The final fare is confirmed as soon as the connection is back.</p></div>') + '<button class="btn mt" data-act="finish">Back to home</button></div></section>' }
  function commCard(c) {
    var b = c.balance || { due: c.dueTotal, limit: 0 }, pay = c.payAt || {}, pct = b.limit ? Math.min(100, Math.round(Math.max(0, b.due) / b.limit * 100)) : 0, out = "";
    if (b.blocked) out += '<div class="card" style="background:#FDE7E4;border-color:#F1B8B0"><b>New trips are paused</b><p class="small" style="margin:4px 0 0">' + E(b.message || "") + '</p></div>';
    if (c.pending && c.pending.length) out += '<div class="card small" style="margin-top:10px"><b>Waiting for Best Ride to confirm</b><br>' + money(c.pending.reduce(function (a, p) { return a + p.amountGhs }, 0)) + ' reported. You will get a message when it is confirmed.</div>';
    if (c.dueTotal > 0) {
      out += '<div class="card" style="margin-top:10px;background:#FFF6E0;border-color:#F3DCA0"><div class="row"><b>You owe Best Ride</b><span class="sp"></span><b>' + money(c.dueTotal) + '</b></div>' +
        (b.limit ? '<div style="height:8px;border-radius:6px;background:#F3DCA0;margin:10px 0 4px;overflow:hidden"><div style="height:100%;width:' + pct + '%;background:' + (b.blocked ? "#C0392B" : b.nearLimit ? "#E5602A" : "#1FAA45") + '"></div></div><p class="small muted" style="margin:0 0 8px">Limit ' + money(b.limit) + (b.deadline ? ' &middot; pay by ' + dt(b.deadline) : "") + '</p>' : "") +
        '<p class="small muted" style="margin:6px 0">You collect the fare in cash, so the commission is paid back to Best Ride:</p><ul class="small" style="margin:0 0 10px;padding-left:18px">' +
        (pay.momo ? '<li>Mobile money to <b>' + E(pay.momo) + '</b> (' + E(pay.momoName || "Best Ride") + ')</li>' : "") + (pay.office ? '<li>In cash at ' + E(pay.office) + '</li>' : "") + '<li>Card or mobile money online</li></ul>' +
        '<button class="btn sm" data-act="paycomm">Pay online</button>' +
        '<h3 style="margin-top:16px">Already paid?</h3><div class="seg"><button data-pm="momo" aria-pressed="' + (S.payMethod !== "office") + '">Mobile money</button><button data-pm="office" aria-pressed="' + (S.payMethod === "office") + '">Cash at office</button></div>' +
        '<input class="in" id="payref" placeholder="' + (S.payMethod === "office" ? "Receipt number" : "Transaction ID") + '" value="' + E(S.payRef || "") + '"><div class="err" id="er">' + E(S.msg) + '</div><button class="btn alt sm" data-act="settle">Tell Best Ride I paid ' + money(c.dueTotal) + '</button></div>';
    } else if (b.due < 0) out += '<div class="card small" style="margin-top:10px;background:#E1F4E7;border-color:#B6E0C4"><b>Credit ' + money(-b.due) + '</b><br>From promo rides. Best Ride takes it off your next commission.</div>';
    else if (!(c.pending && c.pending.length)) out += '<p class="small muted">Nothing due. Thank you.</p>';
    return out }
  function V_earn() {
    var e = S.earn, c = S.comm, per = [["today", "Today"], ["week", "Week"], ["month", "Month"]];
    var mx = e ? Math.max.apply(0, e.series.concat([1])) : 1, days = ["", "", "", "", "Today"];
    return '<section class="scr"><div class="hdr" style="padding-bottom:50px"><h1>Earnings</h1><p>' + (e ? "Net after commission" : "") + '</p></div><div class="sheet"><div class="seg">' + per.map(function (p) { return '<button data-period="' + p[0] + '" aria-pressed="' + (S.period === p[0]) + '">' + p[1] + '</button>' }).join("") + '</div>' +
      (e ? '<div class="big">' + money(e.net) + '</div>' + (e.changePct != null ? '<p class="center small muted" style="margin:0">' + (e.changePct >= 0 ? "Up " : "Down ") + Math.abs(e.changePct) + '% on the previous period</p>' : "") +
        '<div class="bars" aria-label="Last 5 days">' + e.series.map(function (v, i) { return '<div style="height:' + Math.max(4, v / mx * 100) + '%"><i>' + (v ? Math.round(v) : "") + '</i></div>' }).join("") + '</div><p class="center small muted" style="margin:0 0 12px">Last 5 days</p>' +
        '<div class="card small"><div class="row"><span>Trips</span><span class="sp"></span><b>' + e.rides + '</b></div><div class="row" style="margin-top:6px"><span>Distance</span><span class="sp"></span><b>' + e.distanceKm + ' km</b></div><div class="row" style="margin-top:6px"><span>Fares</span><span class="sp"></span><b>' + money(e.fares) + '</b></div>' + (e.bonuses ? '<div class="row" style="margin-top:6px"><span>Bonuses</span><span class="sp"></span><b>' + money(e.bonuses) + '</b></div>' : "") + '<div class="row" style="margin-top:6px"><span>Commission</span><span class="sp"></span><b>-' + money(e.commission) + '</b></div></div>' : '<p class="muted center">Loading...</p>') +
      '<h3>Commission</h3>' + (c ? commCard(c) +
        (c.history.length ? '<div class="small" style="margin-top:10px">' + c.history.slice(0, 5).map(function (h) { return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>' + E(h.tripId) + '</span><span class="sp"></span><span>' + money(h.amountGhs) + '</span><span class="pill g">' + E(h.status) + '</span></div>' }).join("") + '</div>' : "") : "") + '</div>' + nav() + '</section>' }
  function V_trips() {
    return '<section class="scr"><div class="hdr"><h1>Trip history</h1></div><div class="sheet list">' + (S.trips.length ? S.trips.map(function (t) { return '<div style="display:flex;gap:12px;padding:14px 0;border-bottom:1px solid var(--line)"><span><b>' + E(t.destination) + '</b><br><span class="small muted">' + dt(t.completedAt || t.createdAt) + ' &middot; ' + E(t.status) + '</span></span><span class="sp"></span><b>' + (t.fare != null ? money(t.fare) : "") + '</b></div>' }).join("") : '<p class="muted center" style="margin-top:40px">No trips yet.</p>') + '</div>' + nav() + '</section>' }
  function V_me() {
    var p = S.profile, d = S.driver || {}, v = (p && p.vehicle) || {}, ver = (p && p.verification) || {};
    return '<section class="scr"><div class="hdr"><h1>Profile</h1><p>' + E(d.driverId || "") + '</p></div><div class="sheet">' +
      '<div class="row card"><span class="avatar">' + E((d.name || "D").charAt(0)) + '</span><div><b>' + E(d.name || "") + '</b><div class="small muted">' + E(p ? p.phone : "") + '</div>' + (p && p.rating && p.rating.average != null ? '<div class="small"><b>&#9733; ' + p.rating.average.toFixed(1) + '</b> <span class="muted">from ' + p.rating.count + (p.rating.count === 1 ? " rating" : " ratings") + '</span></div>' : "") + '</div></div>' +
      (p ? '<dl class="small" style="display:grid;grid-template-columns:auto 1fr;gap:8px 14px;margin:16px 0"><dt class="muted">Vehicle</dt><dd style="margin:0">' + E([v.colour, v.model, v.type].filter(Boolean).join(" ")) + '</dd><dt class="muted">Plate</dt><dd style="margin:0">' + E(v.registration || "") + '</dd><dt class="muted">Licence</dt><dd style="margin:0">' + E(p.licence ? p.licence.number + " (expires " + p.licence.expiry + ")" : "") + '</dd><dt class="muted">Account</dt><dd style="margin:0">' + E(p.status) + '</dd><dt class="muted">Face check</dt><dd style="margin:0">' + E(String(ver.face || "none").replace("_", " ")) + (ver.faceCheckedAt ? " &middot; " + dt(ver.faceCheckedAt) : "") + '</dd></dl>' : "") +
      pushCard() + '<p class="small muted">To change your details, contact Best Ride support.</p><button class="btn ghost" data-act="logout">Sign out</button></div>' + nav() + '</section>' }
  function M_out() { var due = S.comm && S.comm.dueTotal > 0; return '<div class="modal"><div><h2>Sign out?</h2><p class="small muted">' + (due ? "You have " + money(S.comm.dueTotal) + " commission due. You can pay it later from the Earnings tab. " : "") + (S.online ? "You will go offline." : "") + '</p><button class="btn danger" data-act="logoutgo">Sign out</button><button class="btn ghost" data-act="closemodal">Stay signed in</button></div></div>' }
  function M_sos() { return '<div class="modal"><div><h2>Send an emergency alert?</h2><p class="small muted">We tell the Best Ride control centre your location and your current trip.</p><div class="err" id="er">' + E(S.msg) + '</div><button class="btn danger" data-act="sosgo">Send alert</button><a class="btn ghost" href="tel:' + E(S.emergencyNo || "112") + '" style="text-decoration:none">Call ' + E(S.emergencyNo || "112") + '</a><button class="btn ghost" data-act="closemodal">Cancel</button></div></div>' }
  function M_sent() { return '<div class="modal"><div><h2>Alert sent</h2><p>The control centre has been told. Stay where you are if it is safe. If you are in danger, call <b>' + E(S.emergencyNo || "112") + '</b> now.</p><a class="btn danger" href="tel:' + E(S.emergencyNo || "112") + '" style="text-decoration:none">Call ' + E(S.emergencyNo || "112") + '</a><button class="btn ghost" data-act="closemodal">Close</button></div></div>' }
  function M_cancelled() { return '<div class="modal"><div><h2>Trip cancelled</h2><p class="small muted">The passenger cancelled this ride. You are free to take new requests.</p><button class="btn" data-act="ackcancel">OK</button></div></div>' }
  function dt(s) { return s ? new Date(s).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "" }
  var VIEWS = { chat: V_chat, login: V_login, setup: V_setup, face: V_face, home: V_home, trip: V_trip, summary: V_summary, earn: V_earn, trips: V_trips, me: V_me };
  function render() {
    root.innerHTML = VIEWS[S.screen]() + (S.modal === "out" ? M_out() : S.modal === "cancelled" ? M_cancelled() : S.modal === "sos" ? M_sos() : S.modal === "sent" ? M_sent() : "");
    banner(); var m = $("#map");
    if (m) { var pins = [], t = S.trip; if (S.me) pins.push({ lat: S.me.lat, lng: S.me.lng, kind: "car" });
      if (S.screen === "trip" && t) { if (t.pickupCoords) pins.push({ lat: t.pickupCoords.lat, lng: t.pickupCoords.lng, kind: "pickup" }); if (t.destCoords) pins.push({ lat: t.destCoords.lat, lng: t.destCoords.lng, kind: "dest" }) }
      BRMap.draw(m, { pins: pins, center: S.cfg.mapCenter, tileUrl: S.cfg.tileUrl, attribution: S.cfg.tileAttribution, tiles: !window.BR_DEMO }) }
    if (S.screen === "face" && !S.faceImg && S.faceStatus !== "manual_review") startCam();
    var pr = $("#np"); if (pr) pr.oninput = function () { $("#pwr").innerHTML = pwRules(pr.value).map(function (r) { return '<li class="' + (r[1] ? "ok" : "") + '">' + (r[1] ? "✓ " : "• ") + r[0] + '</li>' }).join("") }; if (pr) pr.oninput();
  }

  // ---------- camera ----------
  async function startCam() {
    var v = $("#vid"); if (!v || stream) return;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false }); v.srcObject = stream } catch (e) { S.faceMsg = "We could not open the camera. Allow camera access, or use your phone camera app below."; var er = $("#er"); if (er) er.textContent = S.faceMsg }
  }
  function stopCam() { if (stream) { stream.getTracks().forEach(function (t) { t.stop() }); stream = null } }
  var faceBlob = null;
  function blobToUrl(b) { faceBlob = b; S.faceImg = URL.createObjectURL(b); stopCam(); render() }

  // ---------- location, polling, offline queue ----------
  function watchPos() { if (!navigator.geolocation || timers.geo) return; timers.geo = navigator.geolocation.watchPosition(function (p) { S.me = { lat: p.coords.latitude, lng: p.coords.longitude, kind: "me" } }, function () {}, { enableHighAccuracy: true }); }
  function startLoops() {
    watchPos();
    if (!timers.poll) timers.poll = setInterval(tick, 4000);
    if (!timers.beat) timers.beat = setInterval(beat, 15000);
  }
  function b64u(k) { var p = "=".repeat((4 - k.length % 4) % 4), r = atob((k + p).replace(/-/g, "+").replace(/_/g, "/")), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o }
  var actx; function chime() {   // in-app alert for a new request while the app is open
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); actx = actx || new (window.AudioContext || window.webkitAudioContext)(); [660, 880].forEach(function (f, i) { var o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; g.gain.value = .15; o.connect(g); g.connect(actx.destination); o.start(actx.currentTime + i * .18); o.stop(actx.currentTime + i * .18 + .15) }) } catch (e) {} }
  var pushOk = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && location.protocol === "https:";
  function pushCard() {
    if (!pushOk) return "";
    return '<div class="card small" style="margin:12px 0"><div class="row"><span><b>Ride alerts</b><br><span class="muted">' + (S.pushOn ? "On. You will be alerted to new rides even when the app is closed." : "Get alerted to new ride requests even when the app is closed.") + '</span></span><span class="sp"></span><button class="btn sm alt" style="width:auto;margin:0" data-act="' + (S.pushOn ? "pushoff" : "pushon") + '">' + (S.pushOn ? "Turn off" : "Turn on") + '</button></div></div>' }
  async function pushInit() { if (!pushOk || Notification.permission !== "granted") return; try { var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { S.pushOn = true; await api("POST", "/driver/push/subscribe", { subscription: sub.toJSON() }) } } catch (e) {} }
  async function tick() {
    if (!S.driver || S.screen === "face" || S.screen === "login") return;
    try {
      var a = await call("GET", "/driver/trips/active");
      if (a.cancelled && !S.modal) { S.trip = null; S.modal = "cancelled"; S.cancelledId = a.cancelled.id; go("home"); return }
      if (a.trip) { var changed = !S.trip || S.trip.status !== a.trip.status; if (!(S.queue.length && S.trip)) S.trip = a.trip; if (S.screen === "home" || changed && S.screen !== "summary") { go("trip") } return }
      if (S.trip && !S.queue.length && S.screen === "trip") { S.trip = null; go("home") }
      if (S.online && !S.trip) { var o = await call("GET", "/driver/trips/open"); var key = JSON.stringify(o.trips.map(function (x) { return x.id })), old = JSON.stringify(S.reqs.map(function (x) { return x.id })); S.blocked = o.blocked || null; var fresh = o.trips.some(function (x) { return old.indexOf(x.id) < 0 }); S.reqs = o.trips; if (fresh) chime(); if ((key !== old || S.blocked) && S.screen === "home") render() }
    } catch (e) {
      if (e.code === "face_check_required" && !S.trip) { S.reqs = []; go("face", { facePurpose: "due", faceImg: null, faceStatus: null, faceMsg: "" }) }
    }
  }
  async function beat() {
    if (!S.driver || !S.online) return;
    try {
      if (S.trip) await call("POST", "/trips/" + S.trip.id + "/heartbeat", S.me ? { lat: S.me.lat, lng: S.me.lng } : {});
      var r = await call("POST", "/driver/status", Object.assign({ online: true }, S.me ? { lat: S.me.lat, lng: S.me.lng } : {}));
      if (r.faceDue && !S.trip) go("face", { facePurpose: "due", faceImg: null, faceStatus: null, faceMsg: "" });   // after 5 online hours; an active trip finishes first
    } catch (e) {}
  }
  function queue(ev) { S.queue.push(ev); saveQ(); banner() }
  var flushing = false;
  async function flush() {
    if (flushing || !S.queue.length) return; flushing = true;
    try { var r = await api("POST", "/driver/sync", { events: S.queue }); var done = {}; r.results.forEach(function (x) { if (x.ok || x.duplicate || (x.status && x.status < 500)) done[x.eventId] = x });
      var comp = r.results.filter(function (x) { return x.ok && x.trip && x.trip.status === "completed" })[0];
      S.queue = S.queue.filter(function (e) { return !done[e.eventId] }); saveQ(); if (comp && S.summary && S.summary.id === comp.trip.id) { S.summary = comp.trip; if (S.screen === "summary") render() }
      S.offline = false; banner(); toast("Back online. Trip updates synced.") } catch (e) { }
    flushing = false;
  }
  var eid = function () { return "ev-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) };
  async function loadSide() { try { S.profile = await call("GET", "/driver/profile") } catch (e) {} try { S.earn = await call("GET", "/driver/earnings?period=today") } catch (e) {} try { S.comm = await call("GET", "/driver/commission") } catch (e) {} }

  // ---------- actions ----------
  var A = {
    login: async function () {
      var id = $("#did").value.trim(); S.setup.id = id; try { if ($("#rm").checked) localStorage.setItem("br_driver_id", id); else localStorage.removeItem("br_driver_id") } catch (e) {}
      try { var r = await call("POST", "/driver-auth/login", { driverId: id, password: $("#pw").value }); BRAPI.token.set(r.token); await boot() }
      catch (e) { if (e.code === "activation_required") { S.setup = { id: id, purpose: "activate", sent: false, dev: null }; return go("setup") } $("#er").textContent = e.message }
    },
    activate: function () { S.setup = { id: ($("#did") || {}).value || "", purpose: "activate", sent: false, dev: null }; go("setup") },
    forgot: function () { S.setup = { id: ($("#did") || {}).value || "", purpose: "reset", sent: false, dev: null }; go("setup") },
    sendcode: async function () {
      var el = $("#did"); if (el) S.setup.id = el.value.trim();
      try { var r = await call("POST", "/driver-auth/code", { driverId: S.setup.id, purpose: S.setup.purpose }); S.setup.sent = true; S.setup.dev = r.devCode || null; render() } catch (e) { S.msg = e.message; var er = $("#er"); if (er) er.textContent = e.message }
    },
    savepw: async function () {
      try { var r = await call("POST", "/driver-auth/set-password", { driverId: S.setup.id, code: $("#cd").value, password: $("#np").value }); BRAPI.token.set(r.token); await boot() } catch (e) { $("#er").textContent = e.message }
    },
    goonline: function () { if (S.driver.status !== "active") return toast("Your account is not active."); go("face", { facePurpose: "online", faceImg: null, faceStatus: null, faceMsg: "" }) },
    snap: function () {
      var v = $("#vid"); if (!v || !v.videoWidth) return ($("#er").textContent = "The camera is not ready yet.");
      var c = document.createElement("canvas"); c.width = Math.min(720, v.videoWidth); c.height = Math.round(c.width * v.videoHeight / v.videoWidth); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); c.toBlob(blobToUrl, "image/jpeg", .85);
    },
    demophoto: function () { var c = document.createElement("canvas"); c.width = 120; c.height = 160; var x = c.getContext("2d"); x.fillStyle = "#d9d2ee"; x.fillRect(0, 0, 120, 160); x.fillStyle = "#4A1FA5"; x.beginPath(); x.arc(60, 62, 28, 0, 7); x.fill(); x.fillRect(25, 105, 70, 55); c.toBlob(blobToUrl, "image/jpeg", .8) },
    retake: function () { faceBlob = null; S.faceImg = null; S.faceMsg = ""; render() },
    submitface: async function () {
      S.busy = true; render();
      try {
        var f = new FormData(); f.append("image", faceBlob, "face.jpg"); var r = await call("POST", "/driver/face-check", f); S.busy = false; S.faceStatus = r.status;
        if (r.status === "verified") {
          if (S.facePurpose === "online") { var st = await call("POST", "/driver/status", Object.assign({ online: true }, S.me ? { lat: S.me.lat, lng: S.me.lng } : {})); S.online = st.online; startLoops(); toast("You are online.") }
          faceBlob = null; S.faceImg = null; return go("home")
        }
        S.faceImg = null; faceBlob = null; S.faceMsg = r.message + (r.status === "failed" ? " Attempts left: " + r.attemptsLeft + "." : ""); render()
      } catch (e) { S.busy = false; S.faceMsg = e.message; render() }
    },
    gooffline: async function () { try { await call("POST", "/driver/status", { online: false }); S.online = false; S.reqs = []; render() } catch (e) { toast(e.message) } },
    decline: async function (el) { var id = el.dataset.id; S.reqs = S.reqs.filter(function (x) { return x.id !== id }); render(); try { await call("POST", "/driver/trips/" + id + "/decline", {}) } catch (e) {} },
    accept: async function (el) {
      S.busy = true; S.msg = ""; render();
      try { var r = await call("POST", "/driver/trips/" + el.dataset.id + "/accept", { eventId: eid() }); S.busy = false; S.trip = r.trip; S.reqs = []; go("trip") }
      catch (e) { S.busy = false; S.msg = e.offline ? "No connection. Try again." : e.message; S.reqs = S.reqs.filter(function (x) { return x.id !== el.dataset.id || e.offline }); render() }
    },
    chat: function () { S.chat = []; go("chat"); loadChat(); clearInterval(chatT); chatT = setInterval(function () { if (S.screen !== "chat") return clearInterval(chatT); loadChat() }, 3000) },
    chatback: function () { clearInterval(chatT); go(S.trip ? "trip" : "home") },
    chatsend: async function () { var i = $("#mtx"), v = i.value.trim(); if (!v) return; i.value = ""; try { await call("POST", "/driver/trips/" + S.trip.id + "/messages", { text: v }); loadChat() } catch (e) { $("#er").textContent = e.message; i.value = v } },
    step: async function () {
      var t = S.trip, type = STEP[t.status][2], ev = { eventId: eid(), tripId: t.id, type: type, at: new Date().toISOString() };
      if (t.parcel && type === "complete") { ev.deliveryCode = ($("#dcode") || {}).value || ""; if (ev.deliveryCode.length !== 4) { S.msg = "Enter the receiver's 4-digit code."; return render() } }
      if (S.me) { ev.lat = S.me.lat; ev.lng = S.me.lng } S.busy = true; render();
      var next = { arrive: "arrived", start: "started", complete: "completed" }[type];
      try { var r = await call("POST", "/driver/trips/" + t.id + "/" + type, ev); S.busy = false; applyStep(r.trip) }
      catch (e) {
        S.busy = false;
        if (e.offline) { queue(ev); t.status = next; if (type === "complete") { S.summary = Object.assign({}, t, { fare: null, commission: null }); S.trip = null; go("summary") } else render() }   // the screen moves on; the server gets the original time later
        else { S.msg = e.message; render() }
      }
    },
    finish: function () { S.summary = null; S.trip = null; loadSide().then(function () { go("home") }) },
    ackcancel: async function () { S.modal = null; try { await call("POST", "/driver/trips/" + S.cancelledId + "/ack-cancel", {}) } catch (e) {} render() },
    paycomm: async function () { try { var r = await call("POST", "/driver/commission/checkout"); location.href = r.authorizationUrl } catch (e) { S.msg = e.message; var er = $("#er"); if (er) er.textContent = e.message } },
    logout: function () { if (S.trip) return toast("Finish your current trip before signing out."); S.modal = "out"; render() },
    logoutgo: async function () { try { if (S.online) await api("POST", "/driver/status", { online: false }) } catch (e) {} try { await api("POST", "/auth/logout") } catch (e) {} S.modal = null; out() },
    eye: function (el) { var i = el.parentNode.querySelector("input"); i.type = i.type === "password" ? "text" : "password" },
    sos: function () { S.msg = ""; S.modal = "sos"; render() },
    sosgo: async function () {
      var b = $('[data-act="sosgo"]'); if (b) b.disabled = true;
      try { var r = await api("POST", "/driver/sos", S.me ? { lat: S.me.lat, lng: S.me.lng } : {}); if (r.emergencyContact) S.emergencyNo = r.emergencyContact; S.modal = "sent"; render() }
      catch (e) { S.msg = (e.offline ? "No connection, so the alert could not be sent. " : e.message + " ") + "Call " + (S.emergencyNo || "112") + " now."; if (b) b.disabled = false; var er = $("#er"); if (er) er.textContent = S.msg }
    },
    settle: async function () {
      var el = $("#payref"); S.payRef = el ? el.value.trim() : ""; S.msg = "";
      try { await call("POST", "/driver/commission/settle", { method: S.payMethod === "office" ? "office" : "momo", reference: S.payRef }); S.payRef = ""; S.comm = await call("GET", "/driver/commission"); toast("Sent. Best Ride will confirm your payment."); render() }
      catch (e) { S.msg = e.message; var er = $("#er"); if (er) er.textContent = e.message }
    },
    pushon: async function () {
      try {
        if (Notification.permission === "denied") return toast("Alerts are blocked. Allow notifications for this app in your phone settings.");
        var perm = await Notification.requestPermission(); if (perm !== "granted") return toast("Alerts were not turned on.");
        var k = await api("GET", "/push/key"); if (!k.publicKey) return toast("Ride alerts are not set up on the server yet.");
        var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(k.publicKey) });
        await api("POST", "/driver/push/subscribe", { subscription: sub.toJSON() }); S.pushOn = true; toast("Ride alerts are on."); render()
      } catch (e) { toast(e.message || "Could not turn on alerts.") }
    },
    pushoff: async function () {
      try { var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { await api("POST", "/driver/push/unsubscribe", { endpoint: sub.endpoint }); await sub.unsubscribe() } S.pushOn = false; render() } catch (e) { toast(e.message) }
    },
    closemodal: function () { S.modal = null; render() }
  };
  function applyStep(t) { if (t.status === "completed") { S.summary = t; S.trip = null; go("summary") } else { S.trip = t; render() } }
  root.addEventListener("click", async function (e) {
    var t = e.target.closest("[data-pm],[data-act],[data-go],[data-tab],[data-period]"); if (!t || t.disabled) return;
    if (t.dataset.pm) { var pr = $("#payref"); S.payRef = pr ? pr.value : ""; S.payMethod = t.dataset.pm; return render() }
    if (t.dataset.act) return A[t.dataset.act](t);
    if (t.dataset.go) return go(t.dataset.go);
    if (t.dataset.period) { S.period = t.dataset.period; S.earn = null; render(); try { S.earn = await call("GET", "/driver/earnings?period=" + S.period) } catch (x) {} return render() }
    if (t.dataset.tab) { S.tab = t.dataset.tab; var s = { home: "home", earn: "earn", trips: "trips", me: "me" }[S.tab]; if (S.trip && s === "home") return go("trip");
      if (s === "earn") { go("earn"); S.earn = await call("GET", "/driver/earnings?period=" + S.period).catch(function () { return null }); S.comm = await call("GET", "/driver/commission").catch(function () { return S.comm }); return render() }
      if (s === "trips") { go("trips"); S.trips = (await call("GET", "/driver/trips").catch(function () { return { trips: [] } })).trips; return render() }
      if (s === "me") { go("me"); S.profile = await call("GET", "/driver/profile").catch(function () { return null }); return render() }
      return go("home") }
  });
  root.addEventListener("change", function (e) { if (e.target.id === "ff" && e.target.files[0]) blobToUrl(e.target.files[0]) });
  root.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.dataset && e.target.dataset.act) { e.preventDefault(); A[e.target.dataset.act](e.target) } });
  window.addEventListener("online", function () { flush() }); window.addEventListener("offline", function () { S.offline = true; banner() });
  setInterval(function () { if (S.queue.length && S.driver) flush() }, 6000);

  async function boot() {
    var m = await call("GET", "/driver/me"); S.driver = m.driver; S.online = !!m.driver.online; S.tab = "home"; watchPos(); await loadSide(); pushInit();
    var a = await call("GET", "/driver/trips/active").catch(function () { return {} });
    if (a.trip) { S.trip = a.trip; startLoops(); return go("trip") }
    if (S.online) startLoops(); else timers.poll || (timers.poll = setInterval(tick, 4000));
    go("home");
  }
  (async function () {
    render(); try { S.cfg = Object.assign(S.cfg, await call("GET", "/config")) } catch (e) {}
    if (BRAPI.token.get()) { try { await boot() } catch (e) { if (e.status === 401 || e.status === 403) { BRAPI.token.set(null); go("login") } } }
  })();
  window.BRDriver = { S: S };
})();
