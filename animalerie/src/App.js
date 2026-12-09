import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Menu from "./components/Menu";
import BouquetsLoader from "./components/BouquetsLoader";
import Home from "./pages/Home";
import Animals from "./pages/Animals";
import Birds from "./pages/Birds";
import Food from "./pages/Food";
import Bouquets from "./pages/Bouquets";
import { isAuthentificated } from "./auth";
import { postData, deleteData } from "./api";

const initialAnimals = [
  { id: 1, nom: "Tom", espece: "Chat", age: 2, descr: "Un chat hyper gentil", image: "/images/Tom.jpg", liked: false },
  { id: 2, nom: "Greta", espece: "Chien", age: 5, descr: "Une chienne adorable pour les enfants", image: "/images/Greta.jpg", liked: false },
  { id: 3, nom: "Brandon", espece: "Chien", age: 10, descr: "Ce bulldog est fait pour les grands amateurs", image: "/images/Brandon.jpg", liked: false },
];

const initialBirds = [
  { id: 1, nom: "Coco", espece: "Perroquet", age: 4, descr: "Un perroquet bavard et très sociable", image: "/images/Coco.jpg", liked: false },
  { id: 2, nom: "Rio", espece: "Ara", age: 7, descr: "Un ara coloré qui adore chanter", image: "/images/Rio.jpg", liked: false },
  { id: 3, nom: "Tweety", espece: "Canari", age: 1, descr: "Un petit canari jaune au chant joyeux", image: "/images/Tweety.jpg", liked: false },
];

// Les produits ne changent pas : pas besoin de state, un simple tableau suffit
const products = [
  { id: 1, nom: "Croquettes Premium", pour: "Chiens et chats", descr: "Croquettes équilibrées, riches en protéines", prix: 2500, image: "/images/croquettes.jpg" },
  { id: 2, nom: "Mélange de graines", pour: "Oiseaux", descr: "Graines variées pour perroquets et canaris", prix: 900, image: "/images/graines.jpg" },
  { id: 3, nom: "Pâtée au poulet", pour: "Chats", descr: "Pâtée tendre en barquette individuelle", prix: 350, image: "/images/pate.jpg" },
];

function toggleInList(list, id) {
  return list.map((item) =>
    item.id === id ? { ...item, liked: !item.liked } : item
  );
}

function App() {
  const [myAnimals, setMyAnimals] = useState(initialAnimals);
  const [myBirds, setMyBirds] = useState(initialBirds);

  // Les bouquets viennent du back-end (remplis par BouquetsLoader)
  const [myBouquets, setMyBouquets] = useState([]);

  // cart = objet { idProduit: quantité }, ex. { 1: 2, 3: 1 }
  const [cart, setCart] = useState({});

  const toggleLikeAnimal = (id) => setMyAnimals(toggleInList(myAnimals, id));
  const toggleLikeBird = (id) => setMyBirds(toggleInList(myBirds, id));

  // Like d'un bouquet : le serveur est la référence (POST = liker, DELETE = retirer)
  const toggleLikeBouquet = (id) => {
    if (!isAuthentificated()) return;

    const bouquet = myBouquets.find((b) => b.id === id);
    const action = bouquet.liked ? deleteData : postData;

    action(`/api/bouquets/${id}/like`)
      .then((data) => {
        setMyBouquets((list) =>
          list.map((b) =>
            b.id === id ? { ...b, liked: data.liked, nbLikes: data.nbLikes } : b
          )
        );
      })
      .catch(console.error);
  };

  // Ajout d'un bouquet (avec ses fleurs) : le serveur renvoie le bouquet créé
  const addBouquet = (formData) => {
    postData("/api/bouquets", formData)
      .then((created) => setMyBouquets((list) => [...list, created]))
      .catch((err) => alert(err.message));
  };

  const addToCart = (id) => {
    setCart({ ...cart, [id]: (cart[id] || 0) + 1 });
  };

  // Total d'articles : on additionne toutes les quantités du panier
  const cartCount = Object.values(cart).reduce((total, qte) => total + qte, 0);

  return (
    <BrowserRouter>
      <Menu />
      <BouquetsLoader onLoaded={setMyBouquets} />

      <Routes>
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<Home animals={myAnimals} birds={myBirds} />} />
        <Route
          path="/animals"
          element={<Animals animals={myAnimals} onToggleLike={toggleLikeAnimal} />}
        />
        <Route
          path="/birds"
          element={<Birds birds={myBirds} onToggleLike={toggleLikeBird} />}
        />
        <Route
          path="/food"
          element={<Food products={products} onAdd={addToCart} cartCount={cartCount} />}
        />
        <Route
          path="/bouquets"
          element={
            <Bouquets
              bouquets={myBouquets}
              onToggleLike={toggleLikeBouquet}
              onAdd={addBouquet}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;