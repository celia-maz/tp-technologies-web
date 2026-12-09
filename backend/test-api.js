const BASE = "http://localhost:5000/api";

async function call(titre, url, options) {
  const res = await fetch(BASE + url, options);
  const data = await res.json().catch(() => null);
  console.log(`\n${titre} -> ${res.status}`);
  console.log(JSON.stringify(data));
  return data;
}

const json = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: body ? JSON.stringify(body) : undefined,
});

async function main() {
  await call("1. GET /bouquets", "/bouquets");
  await call("2. GET /fleurs", "/fleurs");

  // 3. Ajout d'un bouquet (formulaire avec une fausse image)
  const fd = new FormData();
  fd.append("nom", "Bouquet de test");
  fd.append(
    "flowers",
    JSON.stringify([{ flowerId: 1, quantite: 3 }, { flowerId: 2, quantite: 2 }])
  );
  fd.append("image", new Blob(["fausse image"], { type: "image/jpeg" }), "test.jpg");
  const created = await call("3. POST /bouquets", "/bouquets", { method: "POST", body: fd });

  const id = created.id;
  await call(
    "4. PUT /bouquets/" + id,
    `/bouquets/${id}`,
    json("PUT", { nom: "Bouquet modifié", flowers: [{ flowerId: 3, quantite: 4 }] })
  );
  await call("5. POST like", `/bouquets/${id}/like`, { method: "POST" });
  await call("6. GET likes", `/bouquets/${id}/likes`);
  await call("7. GET likers", `/bouquets/${id}/likers`);
  await call("8. DELETE like", `/bouquets/${id}/like`, { method: "DELETE" });
  await call("9. DELETE bouquet", `/bouquets/${id}`, { method: "DELETE" });
  await call("10. GET bouquet supprimé", `/bouquets/${id}`);
}

main();