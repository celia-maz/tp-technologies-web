import Animal from "../components/Animal";

function BirdsList({ birds, onToggleLike }) {
  return (
    <div className="container">
      <div className="row g-4">
        {birds.map((b) => (
          <div className="col-auto" key={b.id}>
            <Animal animal={b} onToggleLike={onToggleLike} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Birds({ birds, onToggleLike }) {
  return (
    <div>
      <div className="container">
        <h1 className="my-4">Nos oiseaux</h1>
      </div>
      <BirdsList birds={birds} onToggleLike={onToggleLike} />
    </div>
  );
}

export default Birds;