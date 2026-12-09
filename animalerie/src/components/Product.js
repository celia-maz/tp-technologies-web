function Product({ product, onAdd }) {
  return (
    <div className="card" style={{ width: "18rem" }}>
      <img src={product.image} className="card-img-top" alt={product.nom} />
      <div className="card-body">
        <h5 className="card-title">{product.nom}</h5>
        <h6 className="card-subtitle mb-2 text-muted">{product.pour}</h6>
        <p className="card-text">{product.descr}</p>
        <p className="fw-bold">{product.prix} DA</p>

        <button className="btn btn-success" onClick={() => onAdd(product.id)}>
          🛒 Ajouter au panier
        </button>
      </div>
    </div>
  );
}

export default Product;