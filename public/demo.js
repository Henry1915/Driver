// Preview only: a pretend backend inside the page so the app can be tried without a server. Not shipped in production (index.html does not load it).
(function () {
  window.BR_DEMO = true;
  var db = { signed: false, activated: { "BR-000841": true }, online: false, faceOk: false, t0: 0, trip: null, trips: [], earned: 0, rides: 0, comm: [], reqAt: 0 };
  var wait = function (v) { return new Promise(function (r) { setTimeout(function () { r(JSON.parse(JSON.stringify(v))) }, 250) }) };
  var fail = function (m, s, code) { var e = new Error(m); e.status = s || 400; e.code = code; return Promise.reject(e) };
  var REQ = { id: "TRIP-DEMO1", type: "Car", status: "requested", pickup: "Osu Oxford Street, Accra", destination: "Kotoka Airport, Accra", pickupCoords: { lat: 5.5557, lng: -0.1822 }, destCoords: { lat: 5.6052, lng: -0.1668 }, distanceKm: 6.1, pickupDistanceKm: 1.4, estimatedFare: 17.2 };
  window.BRDemo = { call: function (m, path, b) {
    var q = path.split("?")[0]; b = b || {};
    if (q === "/config") return wait({ mapCenter: { lat: 5.58, lng: -0.18 } });
    if (q === "/driver-auth/login") { if (!/^BR-\d{6}$/i.test(b.driverId || "")) return fail("Driver ID or password is not right.", 401); if (!db.activated[b.driverId.toUpperCase()]) return fail("Create your password first.", 409, "activation_required"); db.signed = true; return wait({ token: "demo" }) }
    if (q === "/driver-auth/code") return wait({ sent: true, message: "A code was sent to your registered phone.", devCode: "123456" });
    if (q === "/driver-auth/set-password") { if (b.code !== "123456") return fail("That code does not match."); if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(b.password || "")) return fail("Password needs at least 8 characters, with an uppercase letter, a lowercase letter, a number and a special character."); db.signed = true; return wait({ token: "demo" }) }
    if (!db.signed && q !== "/auth/logout") return fail("Sign in", 401);
    if (q === "/driver/me") return wait({ driver: { driverId: "BR-000841", name: "Kwame Mensah", status: "active", online: db.online, vehicleType: "Car" } });
    if (q === "/driver/earnings") return wait({ period: "today", rides: db.rides, distanceKm: db.rides * 6.1, fares: db.earned, bonuses: 0, commission: Math.round(db.earned * 7) / 100, net: Math.round(db.earned * 93) / 100, commissionDue: 0, changePct: null, series: [42, 55.5, 38, 61, Math.round(db.earned * 93) / 100], commissionRate: 0.07 });
    if (q === "/driver/commission") { var due = db.comm.reduce(function (a, c) { return a + c }, 0); due = Math.round(due * 100) / 100; var pend = db.pending || 0;
      return wait({ rate: 0.07, dueTotal: due, balance: { due: due, limit: 100, graceDays: 7, blocked: false, nearLimit: due >= 70, deadline: due > 0 ? new Date(Date.now() + 5 * 864e5).toISOString() : null, message: null, awaitingConfirmation: pend },
        due: db.comm.map(function (c, i) { return { tripId: "TRIP-D" + (i + 1), fare: Math.round(c / 0.07 * 100) / 100, amountGhs: c, promoCreditGhs: 0, at: new Date().toISOString() } }), pending: pend ? [{ tripId: "TRIP-D0", amountGhs: pend, settlementId: "SET-DEMO" }] : [], history: [],
        payAt: { momo: "024 000 0000", momoName: "Best Ride", office: "Best Ride office, Accra" } }) }
    if (q === "/driver/commission/settle") { if (!b.reference) return fail("Transaction ID is required", 400); db.pending = db.comm.reduce(function (a, c) { return a + c }, 0); db.comm = []; return wait({ settlement: { id: "SET-DEMO", amountGhs: db.pending, status: "pending" } }) }
    if (q === "/driver/sos") return wait({ report: { id: "REP-DEMO" }, emergencyContact: "112" })
    if (q === "/push/key") return wait({ publicKey: null })
    if (q === "/driver/commission/checkout") { db.comm = []; return wait({ reference: "demo", authorizationUrl: "#", amountGhs: 0 }) }
    if (q === "/driver/profile") return wait({ driverId: "BR-000841", status: "active", phone: "+233 24 555 0141", rating: { average: 4.8, count: 37 }, licence: { number: "L-100234", expiry: "2026-12-20", daysLeft: 12 }, vehicle: { type: "Car", model: "Toyota Corolla", colour: "Silver", registration: "GR-4821-26" }, verification: { application: "approved", face: db.faceOk ? "verified" : "none", faceCheckedAt: db.faceOk ? new Date().toISOString() : null } });
    if (q === "/driver/face-check") { db.faceOk = true; return wait({ status: "verified", attemptsLeft: 3, message: "Face check passed." }) }
    if (q === "/driver/status") { if (b.online) { if (!db.online && !db.faceOk) return fail("Complete the face check to go online.", 403, "face_check_required"); if (!db.online) { db.faceOk = false; db.reqAt = Date.now() } db.online = true } else { if (db.trip) return fail("Finish your current trip before going offline.", 409); db.online = false } return wait({ online: db.online, faceDue: false }) }
    if (/^\/driver\/trips\/[^/]+\/messages$/.test(q)) { db.msgs = db.msgs || [{ id: "M0", from: "passenger", text: "I am at the blue gate.", at: new Date().toISOString() }]; if (m === "POST") db.msgs.push({ id: "M" + db.msgs.length, from: "driver", text: b.text, at: new Date().toISOString() }); return wait(m === "POST" ? { message: db.msgs[db.msgs.length - 1] } : { messages: db.msgs, open: true }) }
    if (q === "/driver/trips/open") return wait({ trips: db.online && !db.trip && Date.now() - db.reqAt > 3500 && !db.declined ? [REQ] : [] });
    if (q === "/driver/trips/active") return wait({ trip: db.trip, cancelled: null });
    if (q === "/driver/trips") return wait({ trips: db.trips });
    var d = q.match(/^\/driver\/trips\/([^/]+)\/(\w+)$/);
    if (d) { if (d[2] === "decline") { db.declined = true; setTimeout(function () { db.declined = false; db.reqAt = Date.now() }, 6000); return wait({ ok: true }) }
      if (d[2] === "accept") { db.trip = Object.assign({}, REQ, { status: "assigned", passengerName: "Efua", payment: { method: "cash" } }); return wait({ trip: db.trip }) }
      var next = { arrive: "arrived", start: "started", complete: "completed" }[d[2]]; if (!next || !db.trip) return fail("Not found", 404); db.trip.status = next;
      if (next === "completed") { db.trip.fare = 17.2; db.trip.commission = 1.2; db.trip.completedAt = new Date().toISOString(); db.earned += 17.2; db.rides++; db.comm.push(1.2); db.trips.unshift(db.trip); var t = db.trip; db.trip = null; db.reqAt = Date.now(); return wait({ trip: t }) }
      return wait({ trip: db.trip }) }
    if (/^\/trips\/[^/]+\/heartbeat$/.test(q)) return wait({ ok: true });
    if (q === "/driver/sync") return wait({ results: (b.events || []).map(function (e) { return { eventId: e.eventId, ok: true } }) });
    if (q === "/auth/logout") { db.signed = false; return wait({ ok: true }) }
    return fail("Not found", 404);
  } };
})();
