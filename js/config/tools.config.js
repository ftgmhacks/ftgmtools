const T = (name, icon, url, category = "other") => ({ name, icon, url, category });

const FTGM_TOOLS = [
  T("Quran Recitation", "quran-recitation.png", "quranpak.html", "other"),
  T("True Caller", "true-caller.png", "ftgm-caller.html", "other"),
  T("Pak Sim Data", "pak-sim-data.png", "https://ftgmdb.pages.dev", "other"),
  T("Pak Digital", "pak-digital.store.png", "https://pak-digital.store/", "social"),
  T("FTGM HACKBAR", "ftgm-hackbar.png", "https://ftgm-hackbar.pages.dev", "dev"),
  T("HTML Encryptor", "html-en.png", "html-secure", "other"),
  T("Free Hosting", "free-hosting.png", "https://ftgm-hosting.pages.dev", "dev"),
  T("Temp Mail", "temp-mail.png", "t-mail.html", "other"),
  T("Live Channels", "live-channels.png", "live-tv.html", "other"),
  T("Web To Apk", "webtoapk.png", "https://ftgm-webtoapk.site.je", "dev"),
  T("FB Downloader", "fb-downloader.png", "fb-saver.html", "social"),
  T("Tiktok Downloader", "tiktok-downloader.png", "https://fff-tiksaver.vercel.app/", "social"),
  T("CapCut CC", "cc.png", "https://www.mediafire.com/file/pyf0my76b2s43m6/CapCut_Pro_By_ftgmtools.pages.dev_.apk/file", "other"),
  T("Capcut Saver", "capcut-saver.png", "cap-saver.html", "other"),
  T("Web Cloner", "web-cloner.png", "webcopper.html", "dev"),
  T("Thumbnail Saver", "thumbnail-saver.png", "thumbnail.html", "other"),
  T("Post Maker", "post-maker.png", "post-maker.html", "other"),
  T("1200+ LR Presets", "1200-lr-presets.png", "https://www.mediafire.com/file/wgq1e3l6io49jkq/1200%252B_LR_Presets_By_FTGM.zip/file", "other"),
  T("Js Master", "js-master.png", "https://ftgm-js-master.vercel.app/", "other"),
  T("Text To File", "text-to-file.png", "Texttofile.html", "other"),
  T("HTML Editor", "html-editor.png", "code-editor.html", "dev"),
  T("Base 64 Protection", "html-encryptor.png", "html-encryptor.html", "dev"),
  T("Remini Pro", "remini-pro.png", "https://www.mediafire.com/file/rqm54d6zqgy6qxw/Remini_3.7.1308.202520723.apk/file", "other"),
  T("Link Locker", "link-locker.png", "url-locker.html", "dev"),
  T("App Creator", "app-creator.png", "https://www.mediafire.com/file/3dkiik6a9q12whs/FTGM+Web2Apk.apk/file?dkey=ibj0z35o9ig&r=1178", "dev"),
  T("HTML BOSS", "html-boss.png", "html-boss.html", "other"),
  T("Ludo", "ludo.png", "ludo.html", "other"),
  T("Whatsapp Unban Tool", "whatsapp-unban-tool.png", "waunban.html", "social"),
  T("Toolkit Maker V2", "toolkit-maker-v2.png", "toolkit-maker.html", "dev"),
  T("Social Stalker", "social-stalker.png", "social-info.html", "social"),
  T("YT Stalker", "yt-stalker.png", "tube-stall.html", "other"),
  T("GTA HUB", "gta.png", "gta.html", "other"),
  T("Img Resizer", "img-resizer.png", "compressor.html", "other"),
  T("Search Image", "search-image.png", "wallpaper.html", "other"),
  T("X Calculator", "x-calculator.png", "https://wallet-code.vercel.app/", "other"),
  T("Modding Tools", "modding-tools.png", "mod-tools.html", "other"),
  T("Telenor Quiz", "telenor-quiz.png", "tele-quiz.html", "other"),
  T("Assignment Maker", "assignment-maker.png", "https://ftgm-scholar-craft.vercel.app/", "social"),
  T("Video To Mp3", "video-to-mp3.png", "vtoa.html", "social"),
  T("FTGM BOT", "ftgm-bot.png", "https://ftgm-wa-bot.pages.dev", "dev"),
  T("WA DP HACKER", "wa-dp-hacker.png", "https://ftgm-dp-hacker.vercel.app", "social"),
  T("Coming soon", "coming-soon.png", "comingsoon.html", "other"),
];

/* Footer button link — "Get More Free Tools" (edit this single line) */
const FTGM_MORE_TOOLS_LINK = "https://whatsapp.com/channel/0029VbDQFi9KmCPUDQEwVW2W";

/* --- do not edit below --------------------------------------------- */
const FTGM_ICON_DIR = "icons/";
const FTGM_FALLBACK_ICON = "icons/ftgm-logo.png";
const FTGM_CLICK_SOUND = "sounds/click.wav";
