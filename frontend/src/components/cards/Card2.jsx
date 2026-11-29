import styles from "./Card1.module.css";

const Card2 = () => {
  return (
    <div className={styles.productSection}>
      <div className={styles.imageBox}>
        <img
          src="https://rukminim2.flixcart.com/image/224/224/xif0q/t-shirt/r/l/x/l-ycf-try-this-original-imahf85zyqgmt2jn.jpeg?q=90"
          alt="product"
        />

        <div className={styles.quantity}>
          <button>-</button>
          <span>1</span>
          <button>+</button>
        </div>
      </div>

      <div className={styles.details}>
        <h3>Try This Printed Men Hooded Neck Yellow T-Shirt</h3>
        <p className={styles.seller}>Size: XL</p>

        <p className={styles.seller}>Seller : MJ INDUSTRIES</p>

        <p className={styles.outOfStock}>Out of Stock</p>

        <div className={styles.actions}>
          <button>SAVE FOR LATER</button>
          <button>REMOVE</button>
        </div>
      </div>
    </div>
  );
};

export default Card2;
