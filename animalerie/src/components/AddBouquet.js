import { useEffect, useState } from "react";
import { fetchData } from "../api";

function AddBouquet({ onAdd }) {
  const [allFlowers, setAllFlowers] = useState([]); // les fleurs venant du serveur
  const [nom, setNom] = useState("");
  const [file, setFile] = useState(null);
  const [inputKey, setInputKey] = useState(0); // sert à vider le champ fichier
  const [lines, setLines] = useState([]); // composition : [{ flowerId, quantite }]
  const [flowerId, setFlowerId] = useState("");
  const [quantite, setQuantite] = useState(1);
  const [erreur, setErreur] = useState("");

  // Charge la liste des fleurs depuis le back-end
  useEffect(() => {
    fetchData("/api/fleurs")
      .then((list) => {
        setAllFlowers(list);
        if (list.length > 0) setFlowerId(String(list[0].id));
      })
      .catch(console.error);
  }, []);

  const byId = Object.fromEntries(allFlowers.map((f) => [f.id, f]));

  // Ajoute une fleur à la composition (ou augmente sa quantité)
  const addLine = () => {
    const id = Number(flowerId);
    const qte = Number(quantite);
    if (!id || qte < 1) return;
    const existing = lines.find((l) => l.flowerId === id);
    if (existing) {
      setLines(
        lines.map((l) => (l.flowerId === id ? { ...l, quantite: l.quantite + qte } : l))
      );
    } else {
      setLines([...lines, { flowerId: id, quantite: qte }]);
    }
    setQuantite(1);
    setErreur("");
  };

  const removeLine = (id) => setLines(lines.filter((l) => l.flowerId !== id));

  // Prix du bouquet = somme (quantité x prix unitaire)
  const total = lines.reduce(
    (t, l) => t + l.quantite * (byId[l.flowerId]?.prixUnitaire || 0),
    0
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (lines.length === 0) {
      setErreur("Ajoutez au moins une fleur au bouquet.");
      return;
    }

    // FormData = une "enveloppe" qui contient du texte ET un fichier
    const formData = new FormData();
    formData.append("nom", nom);
    formData.append("flowers", JSON.stringify(lines));
    formData.append("image", file);

    onAdd(formData);

    setNom("");
    setFile(null);
    setLines([]);
    setErreur("");
    setInputKey(inputKey + 1);
  };

  return (
    <form className="card card-body mb-4" onSubmit={handleSubmit}>
      <h5>Ajouter un bouquet</h5>

      <div className="row g-2 mb-3">
        <div className="col-md-5">
          <input
            className="form-control"
            placeholder="Nom du bouquet"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
          />
        </div>
        <div className="col-md-7">
          <input
            key={inputKey}
            className="form-control"
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
            required
          />
        </div>
      </div>

      {file && (
        <img
          src={URL.createObjectURL(file)}
          alt="Aperçu"
          style={{ height: "100px", objectFit: "cover" }}
          className="rounded mb-3"
        />
      )}

      <h6>Composition</h6>
      <div className="row g-2 mb-2">
        <div className="col-md-5">
          <select
            className="form-select"
            value={flowerId}
            onChange={(e) => setFlowerId(e.target.value)}
          >
            {allFlowers.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nom} ({f.prixUnitaire} DA)
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-3">
          <input
            className="form-control"
            type="number"
            min="1"
            value={quantite}
            onChange={(e) => setQuantite(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <button type="button" className="btn btn-outline-success w-100" onClick={addLine}>
            Ajouter la fleur
          </button>
        </div>
      </div>

      {lines.length > 0 && (
        <ul className="list-group mb-3">
          {lines.map((l) => (
            <li
              key={l.flowerId}
              className="list-group-item d-flex justify-content-between align-items-center"
            >
              <span>
                {l.quantite} x {byId[l.flowerId]?.nom}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={() => removeLine(l.flowerId)}
              >
                Retirer
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="fw-bold">Prix du bouquet : {total} DA</p>
      {erreur && <p className="text-danger">{erreur}</p>}

      <div>
        <button type="submit" className="btn btn-success">
          ➕ Ajouter le bouquet
        </button>
      </div>
    </form>
  );
}

export default AddBouquet;