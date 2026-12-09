function Animal({ animal, onToggleLike }) {
  return (
    <div className="card" style={{ width: "18rem" }}>
      <img src={animal.image} className="card-img-top" alt={animal.nom} />
      <div className="card-body">
        <h5 className="card-title">{animal.nom}</h5>
        <h6 className="card-subtitle mb-2 text-muted">
          {animal.espece}, {animal.age} ans
        </h6>
        <p className="card-text">{animal.descr}</p>

        <button
          className={animal.liked ? "btn btn-danger" : "btn btn-outline-danger"}
          onClick={() => onToggleLike(animal.id)}
        >
          {animal.liked ? "❤️ Liké" : "🤍 Like"}
        </button>
      </div>
    </div>
  );
}

export default Animal;