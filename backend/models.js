const { Sequelize, DataTypes } = require("sequelize");
const path = require("path");

// Connexion : la base sera le fichier backend/database.sqlite
const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(__dirname, "database.sqlite"),
  logging: false,
});

// ---------- Les modèles (= les tables) ----------

const Flower = sequelize.define("Flower", {
  nom: { type: DataTypes.STRING, allowNull: false, unique: true },
  description: { type: DataTypes.TEXT },
  prixUnitaire: { type: DataTypes.FLOAT, allowNull: false },
});

const Bouquet = sequelize.define("Bouquet", {
  nom: { type: DataTypes.STRING, allowNull: false },
  prix: { type: DataTypes.FLOAT, allowNull: false },
  image: { type: DataTypes.STRING },
  nbLikes: { type: DataTypes.INTEGER, defaultValue: 0 },
});

const User = sequelize.define("User", {
  login: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  nomComplet: { type: DataTypes.STRING, allowNull: false },
});

const Purchase = sequelize.define("Purchase", {
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

// ---------- Les tables intermédiaires ----------

const BouquetFlower = sequelize.define("BouquetFlower", {
  quantite: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
});

const Like = sequelize.define("Like", {});

const PurchaseBouquet = sequelize.define("PurchaseBouquet", {
  quantite: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
});

// ---------- Question 10 : brouillon de bouquet sauvegardé pour un utilisateur ----------

const BouquetDraft = sequelize.define("BouquetDraft", {
  data: { type: DataTypes.TEXT, allowNull: false }, // le brouillon en JSON
});

// ---------- Les associations ----------

Bouquet.belongsToMany(Flower, {
  through: BouquetFlower, foreignKey: "bouquetId", otherKey: "flowerId",
});
Flower.belongsToMany(Bouquet, {
  through: BouquetFlower, foreignKey: "flowerId", otherKey: "bouquetId",
});

User.belongsToMany(Bouquet, {
  through: Like, as: "likedBouquets", foreignKey: "userId", otherKey: "bouquetId",
});
Bouquet.belongsToMany(User, {
  through: Like, as: "likers", foreignKey: "bouquetId", otherKey: "userId",
});

User.hasMany(Purchase, { foreignKey: "userId" });
Purchase.belongsTo(User, { foreignKey: "userId" });

Purchase.belongsToMany(Bouquet, {
  through: PurchaseBouquet, foreignKey: "purchaseId", otherKey: "bouquetId",
});
Bouquet.belongsToMany(Purchase, {
  through: PurchaseBouquet, foreignKey: "bouquetId", otherKey: "purchaseId",
});

// Un utilisateur a un brouillon de bouquet en cours
User.hasOne(BouquetDraft, { foreignKey: "userId" });
BouquetDraft.belongsTo(User, { foreignKey: "userId" });

module.exports = {
  sequelize,
  Flower,
  Bouquet,
  User,
  Purchase,
  BouquetFlower,
  Like,
  PurchaseBouquet,
  BouquetDraft,
};