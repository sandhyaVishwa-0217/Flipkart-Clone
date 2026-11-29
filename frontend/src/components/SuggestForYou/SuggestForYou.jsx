
import { useNavigate } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import styles from "./SuggestForYou.module.css";

const SuggestForYou = ({ products = [], loading = false, error = "" }) => {
  const navigate = useNavigate();

  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  return (
    <div className={styles.Container}>
      <div className={styles.ContainerTop}>
        <h1 className={styles.containerh1}>Suggested For You</h1>
        <div className={styles.rightIcon}>
          <FaArrowRight />
        </div>
      </div>

      <div className={styles.subContainer}>
        {loading ? (
          <p className={styles.stateMessage}>Loading products...</p>
        ) : error ? (
          <p className={styles.stateMessage}>{error}</p>
        ) : products.length === 0 ? (
          <p className={styles.stateMessage}>No products available.</p>
        ) : (
          products.slice(0, 8).map((product) => (
            <div
              key={product._id}
              className={styles.productcontainer}
              onClick={() => navigate(`/product/${product._id}`)}
            >
              <div className={styles.productImage}>
                <img src={product.images?.[0]} alt={product.name} />
              </div>

              <div className={styles.productInfo}>
                <h1 className={styles.productname}>{product.name}</h1>

                <p className={styles.productDescription}>
                  {product.description}
                </p>

                <p className={styles.productrealPrice}>
                  {formatPrice(product.price)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SuggestForYou;
