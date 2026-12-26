const express = require("express");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const ROOT_DIR = __dirname;

app.use("/js/config/tools.config.js", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

app.get("/download/ftgm-cyber-portal.html", (req, res) => {
  return res.download(
    path.join(ROOT_DIR, "downloads", "ftgm-cyber-portal.html"),
    "ftgm-cyber-portal.html"
  );
});

app.use(
  express.static(ROOT_DIR, {
    extensions: ["html"],
    index: "index.html",
  })
);

app.use((req, res) => {
  if (req.accepts("html")) {
    return res.status(404).sendFile(path.join(ROOT_DIR, "index.html"));
  }
  return res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`FTGM Tools server listening on http://${HOST}:${PORT}`);
});
