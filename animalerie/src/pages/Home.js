import { Link } from "react-router-dom";

function Home({ animals, birds }) {
  // filter garde seulement les éléments dont liked vaut true
  const likedAnimals = animals.filter((a) => a.liked).length;
  const likedBirds = birds.filter((b) => b.liked).length;

  return (
    <div className="container">
      {/* Bandeau d'accueil */}
      <div className="p-5 my-4 bg-light rounded-3 text-center">
        <h1 className="display-5 fw-bold">🐾 Bienvenue dans notre animalerie</h1>
        <p className="lead">
          Trouvez le compagnon idéal : chats, chiens, oiseaux, et tout ce qu'il
          faut pour en prendre soin.
        </p>
        <Link to="/animals" className="btn btn-primary btn-lg me-2">
          Voir les animaux
        </Link>
        <Link to="/birds" className="btn btn-outline-primary btn-lg">
          Voir les oiseaux
        </Link>
      </div>

      {/* Aperçu des coups de cœur */}
      <div className="row text-center g-4">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Animaux likés</h5>
              <p className="display-6">
                ❤️ {likedAnimals} / {animals.length}
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Oiseaux likés</h5>
              <p className="display-6">
                ❤️ {likedBirds} / {birds.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;