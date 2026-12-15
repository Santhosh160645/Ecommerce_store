// This card receives ONE laptop through "props" and shows its details.
// onAdd is a function from App.jsx that puts this laptop in the cart.
//<button className="btn small" onClick={() => onAdd(laptop)}>Add to cart</button>
export default function LaptopCard({ laptop, onAdd }) {
  // Work out the discount percentage from the old and new price.
  const discount = Math.round(((laptop.oldPrice - laptop.price) / laptop.oldPrice) * 100);
  const shortDescription = laptop.processor.length > 90
    ? `${laptop.processor.slice(0, 87).trim()}...`
    : laptop.processor;

  return (
    <div className="card">
      <div className="card-img">
        <img src={laptop.image} alt={`${laptop.brand} ${laptop.name}`} />
        <span className="badge">{discount}% off</span>
      </div>
      <div className="card-body">
        <small>{laptop.brand} · {laptop.use}</small>
        <h3>{laptop.name}</h3>
        <ul className="specs">
          <li>{shortDescription}</li>
          <li>{laptop.ram}</li>
          <li>{laptop.storage}</li>
          <li>{laptop.screen}</li>
        </ul>
        <div className="rating">★ {laptop.rating}</div>
        <div className="row">
          <div>
            <strong>₹{laptop.price.toLocaleString('en-IN')}</strong>
            <s className="old">₹{laptop.oldPrice.toLocaleString('en-IN')}</s>
          </div>
          <button className="btn small" onClick={() => onAdd(laptop)}>Add to cart</button>
        </div>
      </div>
    </div>
  );
}