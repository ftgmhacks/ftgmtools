/* FTGM Tools — PWA install popup (auto after 5s) + service worker */
(function () {
  "use strict";
  var deferred = null;
  var overlay = document.getElementById("pwa-popup-overlay");
  var msg = document.getElementById("pwa-popup-msg");
  var installBtn = document.getElementById("pwa-install-btn");

  var previewHost =
    location.hostname.indexOf("id-preview--") === 0 ||
    location.hostname.indexOf("preview--") === 0 ||
    /lovableproject(-dev)?\.com$/.test(location.hostname) ||
    window.top !== window.self;

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
  });

  function show() {
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    if (sessionStorage.getItem("pwaPopupShown")) return;
    sessionStorage.setItem("pwaPopupShown", "1");
    if (!deferred) {
      msg.innerText =
        "Add FTGM Tools to your home screen: open your browser menu and tap \u201cAdd to Home screen\u201d / \u201cInstall app\u201d.";
    }
    overlay.style.display = "flex";
  }

  setTimeout(show, 5000);

  function doInstall() {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; });
      overlay.style.display = "none";
    } else {
      sessionStorage.removeItem("pwaPopupShown");
      show();
    }
  }

  installBtn.addEventListener("click", doInstall);
  document.getElementById("pwa-close-btn").addEventListener("click", function () {
    overlay.style.display = "none";
  });
  document.getElementById("install-app-btn").addEventListener("click", function (e) {
    e.preventDefault();
    doInstall();
  });

  if ("serviceWorker" in navigator && !previewHost && location.protocol === "https:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {});
    });
  }
})();
