import Product from "../components/Product";

function FoodList({ products, onAdd }) {
  return (
    <div className="container">
      <div className="row g-4">
        {products.map((p) => (
          <div className="col-auto" key={p.id}>
            <Product product={p} onAdd={onAdd} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Food({ products, onAdd, cartCount }) {
  return (
    <div>
      <div className="container d-flex justify-content-between align-items-center">
        <h1 className="my-4">Nourriture pour votre animal</h1>
        <span className="badge bg-success fs-5">🛒 Panier : {cartCount}</span>
      </div>
      <FoodList products={products} onAdd={onAdd} />
    </div>
  );
}

export default Food;