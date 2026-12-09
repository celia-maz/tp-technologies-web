import MenuLink from "./MenuLink";
import { isAuthentificated, whoIsAuthentificated } from "../auth";

const menuItems = [
  { to: "/home", label: "Accueil" },
  { to: "/animals", label: "Animaux" },
  { to: "/birds", label: "Oiseaux" },
  { to: "/food", label: "Nourriture pour votre animal" },
  { to: "/bouquets", label: "Bouquets" },
];

function Menu() {
  // Authentifié : on affiche le nom complet de l'utilisateur, sinon "Mon Compte"
  const accountLabel = isAuthentificated() ? whoIsAuthentificated() : "Mon Compte";

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container-fluid">
        <span className="navbar-brand">🐾 Animalerie</span>

        <ul className="navbar-nav me-auto flex-row gap-3">
          {menuItems.map((item) => (
            <MenuLink key={item.to} to={item.to} label={item.label} />
          ))}
        </ul>

        {/* Élément "Mon Compte", à droite du menu */}
        <ul className="navbar-nav flex-row">
          <MenuLink to="/account" label={accountLabel} />
        </ul>
      </div>
    </nav>
  );
}

export default Menu;