/* Sets the look before first paint. "alu" (default) or "pit".
   ?theme=pit|alu in the URL saves the choice on this device. */
(function () {
  var DEFAULT_THEME = "alu";
  var t = DEFAULT_THEME;
  try {
    var q = new URLSearchParams(location.search).get("theme");
    if (q === "alu" || q === "pit") localStorage.setItem("sd-theme", q);
    t = localStorage.getItem("sd-theme") || DEFAULT_THEME;
  } catch (e) { /* storage blocked: keep default */ }
  if (t === "pit") document.documentElement.setAttribute("data-theme", "pit");
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", t === "pit" ? "#20262c" : "#e9ecee");
})();
