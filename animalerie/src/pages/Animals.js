import Animal from "../components/Animal";

function AnimalsList({ animals, onToggleLike }) {
  return (
    <div className="container">
      <div className="row g-4">
        {animals.map((a) => (
          <div className="col-auto" key={a.id}>
            <Animal animal={a} onToggleLike={onToggleLike} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Animals({ animals, onToggleLike }) {
  return (
    <div>
      <div className="container">
        <h1 className="my-4">Nos animaux</h1>
      </div>
      <AnimalsList animals={animals} onToggleLike={onToggleLike} />
    </div>
  );
}

export default Animals;