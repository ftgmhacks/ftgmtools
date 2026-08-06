/* =====================================================================
   FTGM TOOLS  ·  TOOL REGISTRY
   ---------------------------------------------------------------------
   THIS IS THE ONLY FILE YOU EDIT TO ADD / REMOVE A TOOL.

   Add a new tool  ->  copy one line, change the 4 values, save. Done.

     T("Tool Name", "icon-name.png", "page.html", "other"),

     1) "Tool Name"      = text under the icon
     2) "icon-name.png"  = image file inside the  icons/  folder
     3) "page.html"      = link (a local .html file OR a full https:// link)
     4) "other"          = category: "dev" | "social" | "other"

   If the icon file is missing, the FTGM logo is used automatically.
   ===================================================================== */

const T = (name, icon, url, category = "other") => ({ name, icon, url, category });

const FTGM_TOOLS = [
  T("Quran Recitation", "quran-recitation.png", "quranpak.html", "other"),
  T("True Caller", "true-caller.png", "https://truecaller-web.pages.dev/", "other"),
  T("Pak Sim Data", "pak-sim-data.png", "https://ftgmdb.pages.dev", "other"),
  T("Developer Store", "developer-store.png", "https://ftgm-source-codes.vercel.app", "dev"),
  T("Full Site Hacker", "full-site-hacker.png", "full-site-hack.html", "dev"),
  T("Remove BG", "remove-bg.png", "bgremover.html", "other"),
  T("Free Hosting", "free-hosting.png", "https://ftgm-hosting.pages.dev", "dev"),
  T("Temp Mail", "temp-mail.png", "t-mail.html", "other"),
  T("Live Channels", "live-channels.png", "live-tv.html", "other"),
  T("Reels Downloader", "reels-downloader.png", "insta-saver.html", "social"),
  T("FB Downloader", "fb-downloader.png", "itol.html", "social"),
  T("Tiktok Downloader", "tiktok-downloader.png", "https://fff-tiksaver.vercel.app/", "social"),
  T("CapCut Pro", "capcut-pro.png", "https://www.mediafire.com/file/373wek93wmrg23j/CAPCUT+PRO+BY+FTGM.apk/file", "other"),
  T("Capcut Saver", "capcut-saver.png", "cap-saver.html", "other"),
  T("Web Cloner", "web-cloner.png", "webcopper.html", "dev"),
  T("Thumbnail Saver", "thumbnail-saver.png", "thumbnail.html", "other"),
  T("Post Maker", "post-maker.png", "post-maker.html", "other"),
  T("1200+ LR Presets", "1200-lr-presets.png", "https://www.mediafire.com/file/wgq1e3l6io49jkq/1200%252B_LR_Presets_By_FTGM.zip/file", "other"),
  T("Mobiles Info", "mobiles-info.png", "mobile-info.html", "other"),
  T("Text To File", "text-to-file.png", "Texttofile.html", "other"),
  T("HTML Editor", "html-editor.png", "code-editor.html", "dev"),
  T("HTML Encryptor", "html-encryptor.png", "html-encryptor.html", "dev"),
  T("Remini Pro", "remini-pro.png", "https://s1.spiderdown.com/Remini/Remini%20v3.7.1126.202516929%20%28Pro%29.apk", "other"),
  T("Link Locker", "link-locker.png", "url-locker.html", "dev"),
  T("App Creator", "app-creator.png", "https://www.mediafire.com/file/3dkiik6a9q12whs/FTGM+Web2Apk.apk/file?dkey=ibj0z35o9ig&r=1178", "dev"),
  T("HTML BOSS", "html-boss.png", "html-boss.html", "other"),
  T("Ludo", "ludo.png", "ludo.html", "other"),
  T("Whatsapp Unban Tool", "whatsapp-unban-tool.png", "waunbantool.html", "social"),
  T("Toolkit Maker V2", "toolkit-maker-v2.png", "toolkit-maker.html", "dev"),
  T("Social Stalker", "social-stalker.png", "social-info.html", "social"),
  T("YT Stalker", "yt-stalker.png", "tube-stall.html", "other"),
  T("Full Site SS", "full-site-ss.png", "site-ss.html", "dev"),
  T("Img Resizer", "img-resizer.png", "compressor.html", "other"),
  T("Search Image", "search-image.png", "wallpaper.html", "other"),
  T("X Calculator", "x-calculator.png", "https://wallet-code.vercel.app/", "other"),
  T("Modding Tools", "modding-tools.png", "mod-tools.html", "other"),
  T("Telenor Quiz", "telenor-quiz.png", "tele-quiz.html", "other"),
  T("Whatsapp BOT", "whatsapp-bot.png", "https://rd-new-pair-web.vercel.app/", "social"),
  T("Assignment Maker", "assignment-maker.png", "https://ftgm-scholar-craft.vercel.app/", "social"),
  T("Video To Mp3", "video-to-mp3.png", "vtoa.html", "social"),
  T("WA DP HACKER", "wa-dp-hacker.png", "https://ftgm-dp-hacker.vercel.app", "social"),
  T("Coming soon", "coming-soon.png", "comingsoon.html", "other"),
];

/* Footer button link — "Get More Free Tools" (edit this single line) */
const FTGM_MORE_TOOLS_LINK = "https://whatsapp.com/channel/0029VbAVaylCnA7pF6IP0R46";

/* --- do not edit below --------------------------------------------- */
const FTGM_ICON_DIR = "icons/";
const FTGM_FALLBACK_ICON = "icons/ftgm-logo.png";
const FTGM_CLICK_SOUND = "sounds/click.wav";
