const express = require("express");
const { Bouquet, Flower, User, BouquetDraft } = require("./models");

const EMPLOYEE_LOGIN = "employe"; // TEMPORAIRE : remplacé par l'utilisateur connecté plus tard

// Protège l'affichage : empêche d'injecter du HTML dans la page
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

module.exports = function (upload) {
  const router = express.Router();

  const getEmployee = () => User.findOne({ where: { login: EMPLOYEE_LOGIN } });

  // Charge le brouillon : session d'abord, sinon base de données, sinon brouillon vide
  async function loadDraft(req) {
    if (!req.session.draft) {
      const user = await getEmployee();
      const saved = await BouquetDraft.findOne({ where: { userId: user.id } });
      req.session.draft = saved
        ? JSON.parse(saved.data)
        : { nom: "", image: "", flowers: [] };
    }
    return req.session.draft;
  }

  // Sauvegarde le brouillon de la session dans la base
  async function saveDraft(req) {
    const user = await getEmployee();
    const [row] = await BouquetDraft.findOrCreate({
      where: { userId: user.id },
      defaults: { data: JSON.stringify(req.session.draft) },
    });
    row.data = JSON.stringify(req.session.draft);
    await row.save();
  }

  // Supprime le brouillon de la base (après validation ou annulation)
  async function deleteDraft() {
    const user = await getEmployee();
    await BouquetDraft.destroy({ where: { userId: user.id } });
  }

  // ---------- Affichage de la page ----------
  router.get("/", async (req, res) => {
    const draft = await loadDraft(req);
    const message = req.session.message;
    delete req.session.message; // le message ne s'affiche qu'une fois

    const allFlowers = await Flower.findAll({ order: [["nom", "ASC"]] });
    const byId = Object.fromEntries(allFlowers.map((f) => [f.id, f]));

    let total = 0;
    const rows = draft.flowers
      .map((line) => {
        const f = byId[line.flowerId];
        const sousTotal = f.prixUnitaire * line.quantite;
        total += sousTotal;
        return `<tr>
          <td>${esc(f.nom)}</td>
          <td>${line.quantite}</td>
          <td>${f.prixUnitaire} DA</td>
          <td>${sousTotal} DA</td>
          <td>
            <form method="post" action="/backoffice/fleur/supprimer">
              <input type="hidden" name="flowerId" value="${f.id}">
              <button class="btn btn-sm btn-outline-danger">Retirer</button>
            </form>
          </td>
        </tr>`;
      })
      .join("");

    const options = allFlowers
      .map((f) => `<option value="${f.id}">${esc(f.nom)} (${f.prixUnitaire} DA)</option>`)
      .join("");

    res.send(`<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Backoffice</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
</head>
<body>
<div class="container py-4">
  <h1 class="mb-4">Backoffice : nouveau bouquet</h1>
  ${message ? `<div class="alert alert-info">${esc(message)}</div>` : ""}

  <div class="card mb-4"><div class="card-body">
    <h5>1. Informations du bouquet</h5>
    <form method="post" action="/backoffice/infos" enctype="multipart/form-data" class="row g-2">
      <div class="col-md-4">
        <input class="form-control" name="nom" placeholder="Nom du bouquet" value="${esc(draft.nom)}" required>
      </div>
      <div class="col-md-5">
        <input class="form-control" type="file" name="image" accept="image/*">
      </div>
      <div class="col-md-3">
        <button class="btn btn-primary w-100">Enregistrer</button>
      </div>
    </form>
    ${draft.image ? `<img src="/uploads/${esc(draft.image)}" style="height:100px" class="mt-3 rounded">` : ""}
  </div></div>

  <div class="card mb-4"><div class="card-body">
    <h5>2. Composition</h5>
    <form method="post" action="/backoffice/fleur" class="row g-2 mb-3">
      <div class="col-md-5">
        <select class="form-select" name="flowerId">${options}</select>
      </div>
      <div class="col-md-4">
        <input class="form-control" type="number" name="quantite" min="1" value="1" required>
      </div>
      <div class="col-md-3">
        <button class="btn btn-success w-100">Ajouter la fleur</button>
      </div>
    </form>
    <table class="table">
      <thead><tr><th>Fleur</th><th>Quantité</th><th>Prix unitaire</th><th>Sous-total</th><th></th></tr></thead>
      <tbody>${rows || `<tr><td colspan="5" class="text-muted">Aucune fleur pour l'instant</td></tr>`}</tbody>
    </table>
    <p class="fw-bold fs-5">Prix du bouquet : ${total} DA</p>
  </div></div>

  <div class="d-flex gap-2">
    <form method="post" action="/backoffice/valider">
      <button class="btn btn-lg btn-success">Valider le bouquet</button>
    </form>
    <form method="post" action="/backoffice/annuler">
      <button class="btn btn-lg btn-outline-secondary">Annuler le brouillon</button>
    </form>
  </div>
</div>
</body>
</html>`);
  });

  // ---------- Enregistrer le nom et la photo ----------
  router.post("/infos", upload.single("image"), async (req, res) => {
    const draft = await loadDraft(req);
    draft.nom = req.body.nom;
    if (req.file) draft.image = req.file.filename;
    await saveDraft(req);
    res.redirect("/backoffice");
  });

  // ---------- Ajouter une fleur (ou augmenter sa quantité) ----------
  router.post("/fleur", async (req, res) => {
    const draft = await loadDraft(req);
    const flowerId = Number(req.body.flowerId);
    const quantite = Number(req.body.quantite);
    if (quantite >= 1) {
      const line = draft.flowers.find((l) => l.flowerId === flowerId);
      if (line) line.quantite += quantite;
      else draft.flowers.push({ flowerId, quantite });
    }
    await saveDraft(req);
    res.redirect("/backoffice");
  });

  // ---------- Retirer une fleur ----------
  router.post("/fleur/supprimer", async (req, res) => {
    const draft = await loadDraft(req);
    const flowerId = Number(req.body.flowerId);
    draft.flowers = draft.flowers.filter((l) => l.flowerId !== flowerId);
    await saveDraft(req);
    res.redirect("/backoffice");
  });

  // ---------- Valider : le brouillon devient un vrai bouquet ----------
  router.post("/valider", async (req, res) => {
    try {
      const draft = await loadDraft(req);
      if (!draft.nom || !draft.image || draft.flowers.length === 0) {
        req.session.message =
          "Impossible de valider : il faut un nom, une photo et au moins une fleur.";
        return res.redirect("/backoffice");
      }

      const ids = draft.flowers.map((l) => l.flowerId);
      const flowers = await Flower.findAll({ where: { id: ids } });
      const byId = Object.fromEntries(flowers.map((f) => [f.id, f]));

      const prix = draft.flowers.reduce(
        (t, l) => t + l.quantite * byId[l.flowerId].prixUnitaire,
        0
      );

      const bouquet = await Bouquet.create({
        nom: draft.nom,
        prix,
        image: `http://localhost:5000/uploads/${draft.image}`,
      });
      for (const l of draft.flowers) {
        await bouquet.addFlower(byId[l.flowerId], { through: { quantite: l.quantite } });
      }

      delete req.session.draft;
      await deleteDraft();
      req.session.message = `Bouquet « ${bouquet.nom} » créé (${prix} DA).`;
      res.redirect("/backoffice");
    } catch (err) {
      console.error(err);
      req.session.message = "Erreur lors de la création du bouquet.";
      res.redirect("/backoffice");
    }
  });

  // ---------- Annuler le brouillon ----------
  router.post("/annuler", async (req, res) => {
    delete req.session.draft;
    await deleteDraft();
    req.session.message = "Brouillon annulé.";
    res.redirect("/backoffice");
  });

  return router;
};