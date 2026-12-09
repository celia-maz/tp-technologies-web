import Bouquet from "../components/Bouquet";
import AddBouquet from "../components/AddBouquet";

function BouquetsList({ bouquets, onToggleLike }) {
  return (
    <div className="container">
      <div className="row g-4">
        {bouquets.map((b) => (
          <div className="col-auto" key={b.id}>
            <Bouquet bouquet={b} onToggleLike={onToggleLike} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Bouquets({ bouquets, onToggleLike, onAdd }) {
  return (
    <div>
      <div className="container">
        <h1 className="my-4">Nos bouquets</h1>
        <AddBouquet onAdd={onAdd} />
      </div>
      <BouquetsList bouquets={bouquets} onToggleLike={onToggleLike} />
    </div>
  );
}

export default Bouquets;