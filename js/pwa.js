/* FTGM Tools — PWA: manual install (footer button) + service worker.
   No startup install popup — a non-blocking toast is used instead. */
(function () {
  "use strict";
  var deferred = null;

  var previewHost =
    location.hostname.indexOf("id-preview--") === 0 ||
    location.hostname.indexOf("preview--") === 0 ||
    /lovableproject(-dev)?\.com$/.test(location.hostname) ||
    window.top !== window.self;

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
  });

  function doInstall() {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; });
    } else {
      window.ftgmToast(
        "<strong>Install FTGM Tools</strong><small>Open your browser menu and tap \u201cAdd to Home screen\u201d / \u201cInstall app\u201d.</small>",
        "fa-download",
        4000
      );
    }
  }

  var installAppBtn = document.getElementById("install-app-btn");
  if (installAppBtn) {
    installAppBtn.addEventListener("click", function (e) {
      e.preventDefault();
      doInstall();
    });
  }

  if ("serviceWorker" in navigator && !previewHost && location.protocol === "https:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {});
    });
  }
})();
