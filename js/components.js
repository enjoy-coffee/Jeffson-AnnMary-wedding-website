/* ================================================================
   COMPONENTS — toast, calendar links, RSVP demo, wishes, contact
   NOTE: RSVP & Wishes are front-end demos (no backend). Submissions
   are shown as confirmations but NOT stored anywhere.
   ================================================================ */
(function () {
  "use strict";

  /* ---------- Toast ---------- */
  const toast = document.getElementById("toast");
  let toastTimer = null;
  window.showToast = function (msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3600);
  };

  /* ---------- Add-to-calendar (.ics download) ---------- */
  function icsEscape(s) { return s.replace(/,/g, "\\,").replace(/;/g, "\\;"); }

  function downloadICS(evt) {
    const dt = evt.start.replace(/[-:]/g, "").replace(" ", "T") + "00";
    const end = evt.end.replace(/[-:]/g, "").replace(" ", "T") + "00";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//JeffsonAnnMary//Wedding//EN",
      "BEGIN:VEVENT",
      "UID:" + evt.uid + "@jeffson-annmary-wedding",
      "DTSTAMP:" + dt,
      "DTSTART:" + dt,
      "DTEND:" + end,
      "SUMMARY:" + icsEscape(evt.title),
      "LOCATION:" + icsEscape(evt.location),
      "DESCRIPTION:" + icsEscape("Jeffson Francis & Ann Mary Thomas — " + evt.title),
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = evt.uid + ".ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
    window.showToast("Calendar file downloaded — open it to add the event.");
  }

  const CAL_EVENTS = {
    betrothal: { uid: "betrothal", title: "Betrothal — Jeffson & Ann Mary", start: "2026-12-28 12:00", end: "2026-12-28 13:00", location: "St. George Cathedral Church Kothamangalam" },
    "betrothal-reception": { uid: "betrothal-reception", title: "Betrothal Reception — Jeffson & Ann Mary", start: "2026-12-28 13:00", end: "2026-12-28 15:00", location: "St. George Cathedral Church Main Auditorium" },
    ceremony: { uid: "wedding-ceremony", title: "Wedding Ceremony — Jeffson & Ann Mary", start: "2027-01-03 12:30", end: "2027-01-03 14:00", location: "St. Thomas Forane Church, Mattom, Thrissur" },
    reception: { uid: "wedding-reception", title: "Wedding Reception — Jeffson & Ann Mary", start: "2027-01-03 13:00", end: "2027-01-03 15:00", location: "La Maria Castle, Eranellur, Thrissur" },
  };

  document.querySelectorAll("[data-cal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-cal");
      if (CAL_EVENTS[key]) downloadICS(CAL_EVENTS[key]);
    });
  });

  /* ---------- RSVP (front-end demo) ---------- */
  const attendYes = document.getElementById("attendYes");
  const attendNo = document.getElementById("attendNo");
  const fullForm = document.getElementById("fullForm");
  const rsvpForm = document.getElementById("rsvpForm");
  const success = document.getElementById("success");
  const successMsg = document.getElementById("successMsg");
  const submitBtn = document.getElementById("submitBtn");
  const nameInput = document.getElementById("guestNameInput");
  let attending = true;

  if (attendYes && attendNo) {
    attendYes.addEventListener("click", () => {
      attending = true;
      attendYes.classList.add("active");
      attendNo.classList.remove("active");
      attendYes.setAttribute("aria-pressed", "true");
      attendNo.setAttribute("aria-pressed", "false");
      fullForm.style.display = "";
    });
    attendNo.addEventListener("click", () => {
      attending = false;
      attendNo.classList.add("active");
      attendYes.classList.remove("active");
      attendNo.setAttribute("aria-pressed", "true");
      attendYes.setAttribute("aria-pressed", "false");
      fullForm.style.display = "none";
    });
  }

  // Per-event mini counters
  document.querySelectorAll(".event-pick").forEach((pick) => {
    const check = pick.querySelector(".ev-check");
    const count = pick.querySelector(".ev-count");
    const num = pick.querySelector(".mini-count");
    const [minus, plus] = pick.querySelectorAll(".mini-counter button");
    check.addEventListener("change", () => {
      pick.classList.toggle("selected", check.checked);
      count.style.display = check.checked ? "flex" : "none";
    });
    minus.addEventListener("click", () => {
      num.textContent = Math.max(1, parseInt(num.textContent, 10) - 1);
    });
    plus.addEventListener("click", () => {
      num.textContent = Math.min(20, parseInt(num.textContent, 10) + 1);
    });
  });

  if (submitBtn) {
    submitBtn.addEventListener("click", () => {
      if (attending) {
        const name = (nameInput.value || "").trim();
        if (!name) {
          window.showToast("Please tell us your name so we can save your seat.");
          nameInput.focus();
          return;
        }
        const chosen = document.querySelectorAll(".ev-check:checked");
        if (!chosen.length) {
          window.showToast("Please choose at least one event you'll attend.");
          return;
        }
        successMsg.textContent =
          "Thank you, " + name + " — your RSVP has been noted. We can't wait to celebrate with you.";
      } else {
        const name = (nameInput.value || "").trim();
        successMsg.textContent = name
          ? "Thank you, " + name + " — you'll be missed, and we're grateful for your love."
          : "Thank you — you'll be missed, and we're grateful for your love.";
      }
      rsvpForm.style.display = "none";
      success.style.display = "block";
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ---------- Wishes (front-end demo) ---------- */
  const wishesGrid = document.getElementById("wishesGrid");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const wishCount = document.getElementById("wishCount");
  const wName = document.getElementById("wName");
  const wMsg = document.getElementById("wMsg");
  const wishSubmit = document.getElementById("wishSubmit");

/* ----- TO BE EDITED ---------------*/
  const EXTRA_WISHES = [
    { name: "Merlin & Family", msg: "Two beautiful souls, one beautiful beginning. God bless you both abundantly." },
    { name: "Anita Thomas", msg: "May your home be filled with laughter and your hearts with endless love." },
    { name: "Geo Francis", msg: "Wishing you a lifetime of shared dreams coming true. Congratulations!" },
    { name: "The Paroppadi Friends", msg: "Save us a dance — see you at the reception!" },
    { name: "Aunt Sophie", msg: "May every day of your marriage be warmer than the last. All our love." },
    { name: "Joel & Priya", msg: "Here's to forever — you two were made for this." },
  ];

  function wishCard(w) {
    const card = document.createElement("div");
    card.className = "wish-card";
    const initial = (w.name || "G").trim().charAt(0).toUpperCase();
    const avatar = document.createElement("div");
    avatar.className = "wish-avatar";
    avatar.textContent = initial;
    const bodyEl = document.createElement("div");
    const nameEl = document.createElement("div");
    nameEl.className = "wish-card-name";
    nameEl.textContent = w.name;
    const msgEl = document.createElement("div");
    msgEl.className = "wish-card-msg";
    msgEl.textContent = "\u201C" + w.msg + "\u201D";
    bodyEl.appendChild(nameEl);
    bodyEl.appendChild(msgEl);
    card.appendChild(avatar);
    card.appendChild(bodyEl);
    return card;
  }

  if (loadMoreBtn && wishesGrid) {
    let loaded = 0;
    loadMoreBtn.addEventListener("click", () => {
      const batch = EXTRA_WISHES.slice(loaded, loaded + 3);
      batch.forEach((w) => wishesGrid.appendChild(wishCard(w)));
      loaded += batch.length;
      if (wishCount) wishCount.textContent = parseInt(wishCount.textContent, 10) + batch.length;
      if (loaded >= EXTRA_WISHES.length) loadMoreBtn.style.display = "none";
    });
    if (EXTRA_WISHES.length) loadMoreBtn.style.display = "inline-block";
  }

  if (wishSubmit) {
    wishSubmit.addEventListener("click", () => {
      const name = (wName.value || "").trim();
      const msg = (wMsg.value || "").trim();
      if (!name || !msg) {
        window.showToast("Please add your name and a short blessing.");
        (!name ? wName : wMsg).focus();
        return;
      }
      wishesGrid.insertBefore(wishCard({ name, msg }), wishesGrid.firstChild);
      if (wishCount) wishCount.textContent = parseInt(wishCount.textContent, 10) + 1;
      wName.value = "";
      wMsg.value = "";
      window.showToast("Thank you — your blessing has been added.");
    });
  }

  /* ---------- Contact sheet ---------- */
  const sheet = document.getElementById("contactSheet");
  const sheetTitle = document.getElementById("sheetTitle");
  const sheetContacts = document.getElementById("sheetContacts");
  const sheetCancel = document.getElementById("sheetCancel");

  // PLACEHOLDER contact details — confirm before publishing.
  const CONTACTS = [
    { name: "Jeffson Francis K", role: "The Groom", phone: "+918891350766" },
    { name: "Ann Mary Thomas", role: "The Bride", phone: "+919446742402" },
  ];

  function openSheet(mode) {
    sheetTitle.textContent = mode === "wa" ? "Message us on WhatsApp" : "Call us";
    sheetContacts.innerHTML = "";
    CONTACTS.forEach((c) => {
      const a = document.createElement("a");
      a.className = "sheet-contact";
      a.href = mode === "wa" ? "https://wa.me/" + c.phone.replace("+", "") : "tel:" + c.phone;
      if (mode === "wa") { a.target = "_blank"; a.rel = "noopener"; }
      const av = document.createElement("div");
      av.className = "sc-avatar";
      av.textContent = c.name.charAt(0);
      const info = document.createElement("div");
      const n = document.createElement("div");
      n.className = "sc-name";
      n.textContent = c.name;
      const r = document.createElement("div");
      r.className = "sc-sub";
      r.textContent = c.role;
      info.appendChild(n);
      info.appendChild(r);
      a.appendChild(av);
      a.appendChild(info);
      sheetContacts.appendChild(a);
    });
    sheet.classList.add("open");
  }
  function closeSheet() { sheet.classList.remove("open"); }

  const waBtn = document.getElementById("waBtn");
  const callBtn = document.getElementById("callBtn");
  if (waBtn) waBtn.addEventListener("click", () => openSheet("wa"));
  if (callBtn) callBtn.addEventListener("click", () => openSheet("call"));
  if (sheetCancel) sheetCancel.addEventListener("click", closeSheet);
  if (sheet) sheet.addEventListener("click", (e) => { if (e.target === sheet) closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
})();
