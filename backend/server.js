const express = require("express");
const cors = require("cors");
const multer = require("multer");
const session = require("express-session");
const path = require("path");
const fs = require("fs");
const { sequelize } = require("./models");
const seed = require("./seed");

const server = express();
server.use(cors());
server.use(express.json());
server.use(express.urlencoded({ extended: true })); // formulaires HTML classiques

server.use(
  session({
    secret: "tp3-secret-a-changer",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 }, // la session dure 1 heure
  })
);

// ---------- Upload des photos ----------
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
server.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
});

// ---------- Branchement des routes ----------
server.use("/backoffice", require("./backoffice")(upload));
server.use("/api/bouquets", require("./controllers/bouquetController")(upload));
server.use("/api/fleurs", require("./controllers/flowerController"));

// ---------- Démarrage : tables, données de test, puis écoute ----------
async function start() {
  await sequelize.sync();
  await seed();
  server.listen(5000, () => {
    console.log("Listening on port 5000");
  });
}

start();