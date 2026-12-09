const { Flower, Bouquet, User, Purchase } = require("./models");

async function seed() {
  // ---------- 1. Les fleurs ----------
  const flowersData = [
    { nom: "Tulipe", description: "Fleur de printemps aux couleurs vives", prixUnitaire: 200 },
    { nom: "Rose rouge", description: "Symbole de l'amour et de la passion", prixUnitaire: 250 },
    { nom: "Tournesol", description: "Grande fleur jaune qui suit le soleil", prixUnitaire: 300 },
    { nom: "Marguerite", description: "Petite fleur blanche délicate", prixUnitaire: 100 },
    { nom: "Lys", description: "Fleur élégante au parfum puissant", prixUnitaire: 350 },
  ];

  const flowers = {};
  for (const data of flowersData) {
    const [flower] = await Flower.findOrCreate({
      where: { nom: data.nom },
      defaults: data,
    });
    flowers[data.nom] = flower;
  }

  // ---------- 2. Les bouquets (avec leur composition) ----------
  const bouquetsData = [
    {
      nom: "Printemps",
      image: "/images/b1.jpg",
      compo: [["Tulipe", 12], ["Marguerite", 5]],
    },
    {
      nom: "Romance",
      image: "/images/b2.jpg",
      compo: [["Rose rouge", 24]],
    },
    {
      nom: "Soleil",
      image: "/images/b3.jpg",
      compo: [["Tournesol", 10]],
    },
  ];

  const bouquets = {};
  for (const data of bouquetsData) {
    // Le prix du bouquet = somme (quantité x prix unitaire de chaque fleur)
    const prix = data.compo.reduce(
      (total, [nomFleur, qte]) => total + qte * flowers[nomFleur].prixUnitaire,
      0
    );

    const [bouquet, created] = await Bouquet.findOrCreate({
      where: { nom: data.nom },
      defaults: { prix, image: data.image },
    });
    bouquets[data.nom] = bouquet;

    // On remplit la composition seulement si le bouquet vient d'être créé
    if (created) {
      for (const [nomFleur, qte] of data.compo) {
        await bouquet.addFlower(flowers[nomFleur], { through: { quantite: qte } });
      }
    }
  }

  // ---------- 3. Les utilisateurs ----------
  const usersData = [
    { login: "celia", password: "1234", nomComplet: "Celia Test" },
    { login: "client1", password: "1234", nomComplet: "Client Un" },
    { login: "employe", password: "1234", nomComplet: "Employé Fleuriste" },
  ];

  const users = {};
  const newUsers = {};
  for (const data of usersData) {
    const [user, created] = await User.findOrCreate({
      where: { login: data.login },
      defaults: data,
    });
    users[data.login] = user;
    newUsers[data.login] = created;
  }

  // ---------- 4. Quelques likes (seulement pour un utilisateur nouvellement créé) ----------
  if (newUsers["client1"]) {
    for (const nomBouquet of ["Printemps", "Romance"]) {
      await users["client1"].addLikedBouquet(bouquets[nomBouquet]);
      await bouquets[nomBouquet].increment("nbLikes");
    }
  }

  // ---------- 5. Un achat de test (seulement si la table est vide) ----------
  if ((await Purchase.count()) === 0) {
    const purchase = await Purchase.create({ userId: users["client1"].id });
    await purchase.addBouquet(bouquets["Soleil"], { through: { quantite: 2 } });
  }

  console.log("Données de test prêtes.");
}

module.exports = seed;