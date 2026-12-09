const express = require("express");
const { Flower } = require("../models");

const router = express.Router();

// Lister les fleurs
router.get("/", async (req, res) => {
  try {
    const flowers = await Flower.findAll({ order: [["nom", "ASC"]] });
    res.json(flowers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

module.exports = router;