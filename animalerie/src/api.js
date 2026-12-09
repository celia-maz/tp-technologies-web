const API = "http://localhost:5000";

// Fonction commune : envoie la requête et renvoie la réponse JSON
async function request(path, options = {}) {
  const res = await fetch(API + path, options);
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error((data && data.error) || `Erreur ${res.status}`);
  }
  return data;
}

// GET : récupérer des données
export function fetchData(path) {
  return request(path);
}

// POST : envoyer des données (un FormData est envoyé tel quel, le reste en JSON)
export function postData(path, body) {
  if (body instanceof FormData) {
    return request(path, { method: "POST", body });
  }
  return request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

// DELETE : supprimer / retirer
export function deleteData(path) {
  return request(path, { method: "DELETE" });
}