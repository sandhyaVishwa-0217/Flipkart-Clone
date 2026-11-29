import styles from "./Card1.module.css";

const Card1 = ({ product, onUpdateQuantity, onRemove }) => {
  const getExpectedDelivery = () => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 5);

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7);

    const options = {
      day: "numeric",
      month: "short",
    };

    return `${startDate.toLocaleDateString("en-IN", options)} - ${endDate.toLocaleDateString("en-IN", options)}`;
  };

  return (
    <div className={styles.productSection}>
      <div className={styles.imageBox}>
        <img
          src={product.images?.[0] || product.image || ""}
          alt={product.name}
        />

        <div className={styles.quantity}>
          <button
            onClick={() => onUpdateQuantity(product._id, product.quantity - 1)}
            disabled={product.quantity <= 1}
          >
            −
          </button>

          <span>{product.quantity}</span>

          <button
            onClick={() => onUpdateQuantity(product._id, product.quantity + 1)}
            disabled={product.quantity >= Math.min(product.stock, 10)}
          >
            +
          </button>
        </div>
      </div>

      <div className={styles.details}>
        <h3>{product.name}</h3>

        <p className={styles.info}>
          {product.description || "No description available"}
        </p>

        {product.selectedSize && (
          <p className={styles.info}>Size: {product.selectedSize}</p>
        )}

        <p className={styles.price}>₹{product.price * product.quantity}</p>

        <p className={styles.deliveryDate}>
          Delivery by {getExpectedDelivery()}
        </p>

        <div className={styles.actions}>
          <button type="button" onClick={() => onRemove(product._id)}>
            REMOVE
          </button>
        </div>
      </div>
    </div>
  );
};

export default Card1;
