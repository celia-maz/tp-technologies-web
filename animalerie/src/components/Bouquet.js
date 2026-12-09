import { useEffect, useState } from "react";
import { isAuthentificated } from "../auth";
import { fetchData } from "../api";

function Bouquet({ bouquet, onToggleLike }) {
  const authentifie = isAuthentificated();

  const [showLikers, setShowLikers] = useState(false);
  const [likers, setLikers] = useState([]);

  // Charge la liste des utilisateurs qui ont liké, quand on ouvre la liste
  // et à chaque fois que le nombre de likes change
  useEffect(() => {
    if (!showLikers) return;
      fetchData(`/api/bouquets/${bouquet.id}/likers`)
       .then(setLikers)
       .catch(console.error);
  }, [showLikers, bouquet.id, bouquet.nbLikes]);

  // Style du bouton Like : gris si non authentifié
  let likeClass = "btn btn-outline-danger";
  if (!authentifie) likeClass = "btn btn-secondary";
  else if (bouquet.liked) likeClass = "btn btn-danger";

  return (
    <div className="card" style={{ width: "18rem" }}>
      <img
        src={bouquet.image}
        className="card-img-top"
        alt={bouquet.nom}
        style={{ height: "220px", objectFit: "cover" }}
      />
      <div className="card-body">
        <h5 className="card-title">{bouquet.nom}</h5>
        <h6 className="card-subtitle mb-2 text-muted">{bouquet.fleurs}</h6>
        <p className="fw-bold">{bouquet.prix} DA</p>

        <div className="d-flex align-items-center gap-3">
          <button
            className={likeClass}
            disabled={!authentifie}
            onClick={() => onToggleLike(bouquet.id)}
          >
            {bouquet.liked ? "❤️ Liké" : "🤍 Like"}
          </button>

          {/* Le nombre de likes est cliquable : il ouvre la liste des utilisateurs */}
          <button
            className="btn btn-link p-0"
            onClick={() => setShowLikers(!showLikers)}
          >
            {bouquet.nbLikes} like{bouquet.nbLikes > 1 ? "s" : ""}
          </button>
        </div>

        {!authentifie && (
          <small className="text-muted d-block mt-2">Connectez-vous pour liker</small>
        )}

        {showLikers && (
          <ul className="list-group list-group-flush mt-3">
            {likers.length === 0 && (
              <li className="list-group-item text-muted">Aucun like pour l'instant</li>
            )}
            {likers.map((u) => (
              <li className="list-group-item" key={u.id}>
                {u.nomComplet} <small className="text-muted">({u.login})</small>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Bouquet;