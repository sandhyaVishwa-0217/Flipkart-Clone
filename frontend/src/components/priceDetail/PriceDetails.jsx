import styles from "./PriceDetails.module.css";

function PriceDetails({ products = [] }) {
  const totalItems = products.reduce(
    (total, product) => total + product.quantity,
    0,
  );

  const subtotal = products.reduce(
    (total, product) => total + Number(product.price) * product.quantity,
    0,
  );

  const platformFee = products.length > 0 ? 9 : 0;
  const totalAmount = subtotal + platformFee;

  return (
    <div className={styles.box}>
      <div className={styles.heading}>PRICE DETAILS</div>

      <div className={styles.content}>
        <div className={styles.row}>
          <span>Price ({totalItems} items)</span>
          <span>₹{subtotal}</span>
        </div>

        <div className={styles.row}>
          <span>Platform Fee</span>
          <span>₹{platformFee}</span>
        </div>

        <hr className={styles.hr} />

        <div className={styles.total}>
          <span>Total Amount</span>
          <span>₹{totalAmount}</span>
        </div>

        <hr className={styles.hr} />
      </div>
    </div>
  );
}

export default PriceDetails;
