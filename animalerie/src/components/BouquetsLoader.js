import { useEffect } from "react";
import { fetchData } from "../api";

function BouquetsLoader({ onLoaded }) {
  useEffect(() => {
    fetchData("/api/bouquets")
      .then(onLoaded)
      .catch((err) => console.error("Erreur chargement des bouquets :", err));
  }, [onLoaded]);

  return null;
}

export default BouquetsLoader;