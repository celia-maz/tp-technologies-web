const { sequelize, Bouquet, Flower, User, Purchase } = require("./models");
const seed = require("./seed");

async function main() {
  await sequelize.sync();
  await seed();

  console.log("Fleurs :", await Flower.count());
  console.log("Bouquets :", await Bouquet.count());
  console.log("Utilisateurs :", await User.count());
  console.log("Achats :", await Purchase.count());

  const bouquets = await Bouquet.findAll({ include: Flower });
  bouquets.forEach((b) => {
    const compo = b.Flowers.map((f) => `${f.BouquetFlower.quantite} ${f.nom}`).join(", ");
    console.log(`- ${b.nom} | ${b.prix} DA | ${b.nbLikes} likes | ${compo}`);
  });
}

main();