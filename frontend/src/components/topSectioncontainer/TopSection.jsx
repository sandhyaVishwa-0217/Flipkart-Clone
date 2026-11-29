import { useNavigate } from "react-router-dom";
import styles from "./TopSection.module.css";

const TopSection = ({
  title = "In Demand",
  products = [],
  loading = false,
  error = "",
  background = "#ffffff",
}) => {
  const navigate = useNavigate();

  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  return (
    <div
      className={styles.trendsSection}
      style={{ backgroundColor: background }}
    >
      <h3 className={styles.trendsSectionh3}>{title}</h3>

      <div className={styles.container}>
        {loading ? (
          <p className={styles.stateMessage}>Loading products...</p>
        ) : error ? (
          <p className={styles.stateMessage}>{error}</p>
        ) : products.length === 0 ? (
          <p className={styles.stateMessage}>No products available.</p>
        ) : (
          products.map((product) => (
            <div
              key={product._id}
              className={styles.productCard}
              onClick={() => navigate(`/product/${product._id}`)}
            >
              <div className={styles.trendsSectionImageContainer}>
                <img
                  src={product.images?.[0]}
                  alt={product.name}
                  className={styles.trendsSectionImage}
                />
              </div>

              <div className={styles.productInfo}>
                <p className={styles.productName}>{product.name}</p>
                <p className={styles.productDescription}>
                  {product.description}
                </p>
                <h4>{formatPrice(product.price)}</h4>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TopSection;