/* Card behaviour.
   - Scans carry ?s=1. On an iPhone or iPad the contact sheet opens by itself once per visit.
   - Everyone else gets the "Save contact" button (a real /tim.vcf file).
   - "Show my QR code": card link QR, or the "No signal" vCard QR that works with no internet. */
(function () {
  "use strict";
  var AUTO_VCARD = true;   // set false if the real-phone test shows a download prompt instead of the contact sheet
  var AUTO_DELAY_MS = 700;

  var params = new URLSearchParams(location.search);
  var ua = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/.test(ua);

  var hint = document.getElementById("save-hint");
  document.getElementById("save").addEventListener("click", function () {
    if (isAndroid) hint.hidden = false;
  });

  if (AUTO_VCARD && isIOS && params.get("s") === "1") {
    var done = false;
    try { done = sessionStorage.getItem("sd-vcard-shown") === "1"; } catch (e) {}
    if (!done) {
      try { sessionStorage.setItem("sd-vcard-shown", "1"); } catch (e) {}
      setTimeout(function () { location.href = "tim.vcf"; }, AUTO_DELAY_MS);
    }
  }

  // Event tag for the showroom's messages (?e=CES 2027)
  var ev = params.get("e");
  if (ev) { try { sessionStorage.setItem("sd-event", ev.slice(0, 60)); } catch (e) {} }

  var layer = document.getElementById("qr-layer");
  var img = document.getElementById("qr-img");
  var note = document.getElementById("qr-note");
  var last = null;
  function open() { last = document.activeElement; layer.hidden = false; layer.querySelector(".qr-box").focus(); }
  function close() { layer.hidden = true; if (last) last.focus(); }
  document.getElementById("qr-open").addEventListener("click", open);
  document.getElementById("qr-close").addEventListener("click", close);
  layer.addEventListener("click", function (e) {
    if (e.target === layer) { close(); return; }
    var b = e.target.closest("[data-qr]");
    if (!b) return;
    var kind = b.getAttribute("data-qr");
    Array.prototype.forEach.call(layer.querySelectorAll("[data-qr]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    if (kind === "vcard") {
      img.src = "assets/qr/qr-vcard.svg"; img.alt = "QR code that holds Tim's contact";
      note.textContent = "Saves the contact with no internet on either phone.";
    } else {
      img.src = "assets/qr/qr-card.svg"; img.alt = "QR code that opens Tim's card";
      note.textContent = "Opens this card and saves the contact.";
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !layer.hidden) close(); });

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
