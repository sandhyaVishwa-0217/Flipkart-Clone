import Card1 from "../cards/Card1";
import styles from "./Card.module.css";

const Card = ({
  products,
  onUpdateQuantity,
  onRemove,
  selectedAddress,
  onPlaceOrder,
  placingOrder,
}) => {
  return (
    <div className={styles.orderCard}>
      <div className={styles.header}>
        <h2>My Cart ({products.length})</h2>
      </div>

      {products.length > 0 ? (
        products.map((product) => (
          <Card1
            key={product._id}
            product={product}
            onUpdateQuantity={onUpdateQuantity}
            onRemove={onRemove}
          />
        ))
      ) : (
        <div className={styles.empty}>
          <p>Your cart is empty.</p>
        </div>
      )}

      <div className={styles.footer}>
        <button
          disabled={!products.length || !selectedAddress || placingOrder}
          onClick={onPlaceOrder}
        >
          {placingOrder ? "PLACING ORDER..." : "PLACE ORDER"}
        </button>
      </div>
    </div>
  );
};

export default Card;
