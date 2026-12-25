/* FTGM Tools — content protection: dev tools / source view blocked */
(function () {
  "use strict";
  var block = function (e) { e.preventDefault(); return false; };

  function securityError(reason) {
    if (document.getElementById("ftgm-security-lock")) return;
    var el = document.createElement("div");
    el.id = "ftgm-security-lock";
    el.setAttribute(
      "style",
      "position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;" +
        "text-align:center;padding:24px;background:#050510;color:#ff4d6d;font-family:monospace;",
    );
    el.innerHTML =
      '<div><div style="font-size:54px;line-height:1">&#9888;</div>' +
      '<h2 style="margin:14px 0 6px;font-size:22px;color:#ff4d6d">SECURITY ERROR</h2>' +
      '<p style="margin:0;color:#9aa0b5;max-width:420px;font-size:14px">' +
      "Access to the source code and developer tools of FTGM Tools is not permitted. " +
      "This session has been locked." +
      (reason ? "<br><br>Code: " + reason : "") +
      "</p></div>";
    document.documentElement.appendChild(el);
    try { document.body.style.overflow = "hidden"; } catch (e) {}
  }
  window.ftgmSecurityError = securityError;

  document.addEventListener("contextmenu", block);
  document.addEventListener("selectstart", function (e) {
    if (e.target.closest && e.target.closest(".tool-card")) return block(e);
  });
  document.addEventListener("dragstart", block);
  document.addEventListener("copy", block);
  document.addEventListener("cut", block);

  document.addEventListener(
    "keydown",
    function (e) {
      var k = (e.key || "").toUpperCase();
      var devCombo =
        k === "F12" ||
        (e.ctrlKey && e.shiftKey && ["I", "J", "C", "K", "E", "M"].indexOf(k) !== -1) ||
        (e.metaKey && e.altKey && ["I", "J", "C", "U"].indexOf(k) !== -1) ||
        (e.ctrlKey && ["U", "S", "P"].indexOf(k) !== -1);
      if (devCombo) {
        e.preventDefault();
        e.stopPropagation();
        securityError("DEV-KEY-BLOCKED");
        return false;
      }
    },
    true,
  );

  /* devtools open detection (window size + debugger timing) */
  var locked = false;
  function check() {
    if (locked || window.top !== window.self) return;
    var sizeGap =
      window.outerWidth - window.innerWidth > 170 ||
      window.outerHeight - window.innerHeight > 170;
    var t0 = performance.now();
    // eslint-disable-next-line no-debugger
    debugger;
    var slow = performance.now() - t0 > 120;
    if (sizeGap || slow) {
      locked = true;
      securityError("DEVTOOLS-DETECTED");
    }
  }
  setInterval(check, 1200);
})();
