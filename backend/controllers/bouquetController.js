const express = require("express");
const { Bouquet, Flower, User } = require("../models");

// TEMPORAIRE : utilisateur courant en dur, remplacé par l'utilisateur authentifié (exercice 3)
const CURRENT_LOGIN = "celia";
const getCurrentUser = () => User.findOne({ where: { login: CURRENT_LOGIN } });

const httpError = (status, message) =>
  Object.assign(new Error(message), { status });

// Enveloppe chaque route : toute erreur devient une réponse JSON propre
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    if (!err.status) console.error(err);
    res
      .status(err.status || 500)
      .json({ error: err.status ? err.message : "Erreur serveur" });
  });

// Lit la liste de fleurs envoyée par le client : [{ flowerId, quantite }, ...]
// (texte JSON si l'envoi est un formulaire avec fichier, tableau si c'est du JSON)
function parseFlowers(raw) {
  if (!raw) return [];
  let list;
  try {
    list = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    throw httpError(400, "Le champ flowers doit être un JSON valide");
  }
  if (!Array.isArray(list)) throw httpError(400, "Le champ flowers doit être un tableau");
  return list
    .map((l) => ({ flowerId: Number(l.flowerId), quantite: Number(l.quantite) }))
    .filter((l) => l.flowerId && l.quantite >= 1);
}

// Charge les fleurs demandées et calcule le prix du bouquet
async function loadFlowers(lines) {
  const flowers = await Flower.findAll({ where: { id: lines.map((l) => l.flowerId) } });
  const byId = Object.fromEntries(flowers.map((f) => [f.id, f]));
  for (const l of lines) {
    if (!byId[l.flowerId]) throw httpError(400, `Fleur ${l.flowerId} introuvable`);
  }
  const prix = lines.reduce(
    (total, l) => total + l.quantite * byId[l.flowerId].prixUnitaire,
    0
  );
  return { byId, prix };
}

// Remplace la composition d'un bouquet
async function setComposition(bouquet, lines, byId) {
  await bouquet.setFlowers([]);
  for (const l of lines) {
    await bouquet.addFlower(byId[l.flowerId], { through: { quantite: l.quantite } });
  }
}

// Transforme un bouquet de la base en objet pour le front-end
function formatBouquet(b, likedIds = new Set()) {
  const flowers = b.Flowers || [];
  return {
    id: b.id,
    nom: b.nom,
    fleurs:
      flowers.length > 0
        ? flowers.map((f) => `${f.BouquetFlower.quantite} ${f.nom}`).join(", ")
        : "Composition non précisée",
    composition: flowers.map((f) => ({
      flowerId: f.id,
      nom: f.nom,
      quantite: f.BouquetFlower.quantite,
    })),
    prix: b.prix,
    image: b.image,
    nbLikes: b.nbLikes,
    liked: likedIds.has(b.id),
  };
}

async function likedIdsOf(user) {
  const list = await user.getLikedBouquets();
  return new Set(list.map((b) => b.id));
}

async function findOr404(id) {
  const bouquet = await Bouquet.findByPk(id);
  if (!bouquet) throw httpError(404, "Bouquet introuvable");
  return bouquet;
}

module.exports = function (upload) {
  const router = express.Router();

  // ---------- Lister les bouquets ----------
  router.get(
    "/",
    wrap(async (req, res) => {
      const user = await getCurrentUser();
      const likedIds = await likedIdsOf(user);
      const bouquets = await Bouquet.findAll({
        include: Flower,
        order: [["id", "ASC"]],
      });
      res.json(bouquets.map((b) => formatBouquet(b, likedIds)));
    })
  );

  // ---------- Un seul bouquet ----------
  router.get(
    "/:id",
    wrap(async (req, res) => {
      const bouquet = await Bouquet.findByPk(req.params.id, { include: Flower });
      if (!bouquet) throw httpError(404, "Bouquet introuvable");
      const user = await getCurrentUser();
      res.json(formatBouquet(bouquet, await likedIdsOf(user)));
    })
  );

  // ---------- Ajouter un bouquet avec ses fleurs ----------
  router.post(
    "/",
    upload.single("image"),
    wrap(async (req, res) => {
      const { nom } = req.body;
      const lines = parseFlowers(req.body.flowers);
      if (!nom) throw httpError(400, "Le nom est obligatoire");
      if (!req.file) throw httpError(400, "Une photo (image) est obligatoire");
      if (lines.length === 0) throw httpError(400, "Il faut au moins une fleur");

      const { byId, prix } = await loadFlowers(lines);
      const bouquet = await Bouquet.create({
        nom,
        prix,
        image: `http://localhost:5000/uploads/${req.file.filename}`,
      });
      await setComposition(bouquet, lines, byId);

      const full = await Bouquet.findByPk(bouquet.id, { include: Flower });
      res.status(201).json(formatBouquet(full));
    })
  );

  // ---------- Modifier un bouquet ----------
  router.put(
    "/:id",
    upload.single("image"),
    wrap(async (req, res) => {
      const bouquet = await findOr404(req.params.id);

      if (req.body.nom) bouquet.nom = req.body.nom;
      if (req.file) {
        bouquet.image = `http://localhost:5000/uploads/${req.file.filename}`;
      }
      if (req.body.flowers !== undefined) {
        const lines = parseFlowers(req.body.flowers);
        if (lines.length === 0) {
          throw httpError(400, "Un bouquet doit contenir au moins une fleur");
        }
        const { byId, prix } = await loadFlowers(lines);
        await setComposition(bouquet, lines, byId);
        bouquet.prix = prix;
      }
      await bouquet.save();

      const full = await Bouquet.findByPk(bouquet.id, { include: Flower });
      const user = await getCurrentUser();
      res.json(formatBouquet(full, await likedIdsOf(user)));
    })
  );

  // ---------- Supprimer un bouquet ----------
  router.delete(
    "/:id",
    wrap(async (req, res) => {
      const bouquet = await findOr404(req.params.id);
      await bouquet.setFlowers([]);
      await bouquet.setLikers([]);
      await bouquet.setPurchases([]);
      await bouquet.destroy();
      res.json({ ok: true, id: bouquet.id });
    })
  );

  // ---------- Nombre de likes ----------
  router.get(
    "/:id/likes",
    wrap(async (req, res) => {
      const bouquet = await findOr404(req.params.id);
      res.json({ id: bouquet.id, nbLikes: bouquet.nbLikes });
    })
  );

  // ---------- Liste des utilisateurs qui ont liké ----------
  router.get(
    "/:id/likers",
    wrap(async (req, res) => {
      const bouquet = await findOr404(req.params.id);
      const users = await bouquet.getLikers({
        attributes: ["id", "login", "nomComplet"], // jamais le mot de passe
        joinTableAttributes: [],
      });
      res.json(users);
    })
  );

  // ---------- Mettre un like ----------
  router.post(
    "/:id/like",
    wrap(async (req, res) => {
      const bouquet = await findOr404(req.params.id);
      const user = await getCurrentUser();
      if (!(await user.hasLikedBouquet(bouquet))) {
        await user.addLikedBouquet(bouquet);
        await bouquet.increment("nbLikes");
      }
      await bouquet.reload();
      console.log("Like reçu pour le bouquet", bouquet.id);
      res.json({ id: bouquet.id, liked: true, nbLikes: bouquet.nbLikes });
    })
  );

  // ---------- Retirer un like ----------
  router.delete(
    "/:id/like",
    wrap(async (req, res) => {
      const bouquet = await findOr404(req.params.id);
      const user = await getCurrentUser();
      if (await user.hasLikedBouquet(bouquet)) {
        await user.removeLikedBouquet(bouquet);
        await bouquet.decrement("nbLikes");
      }
      await bouquet.reload();
      console.log("Like retiré pour le bouquet", bouquet.id);
      res.json({ id: bouquet.id, liked: false, nbLikes: bouquet.nbLikes });
    })
  );

  return router;
};