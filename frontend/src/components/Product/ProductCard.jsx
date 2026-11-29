import { useNavigate } from "react-router-dom";
import style from "./ProductCard.module.css";

const ProductCard = ({ product }) => {
  const navigate = useNavigate();

  const handleImageError = (e) => {
    e.target.src = "https://via.placeholder.com/400x400?text=No+Image";
  };

  return (
    <div
      className={style.ProductCard}
      onClick={() => navigate(`/product/${product._id}`)}
      style={{ cursor: "pointer" }}
    >
      <div className={style.ProductImageBox}>
        <img
          className={style.Productimg}
          src={product.images?.[0] || ""}
          alt={product.name}
          onError={handleImageError}
          loading="lazy"
        />
      </div>

      <div className={style.productDetails}>
        <h3 className={style.productName}>{product.name}</h3>

        <div className={style.div}>
          <p className={style.productDescription}>{product.description}</p>

          <img
            className={style.Assuredimg}
            src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/fa_9e47c1.png"
            alt="Assured"
          />
        </div>

        <div className={style.productpriceSection}>
          <h1 className={style.Productprice}>₹{product.price}</h1>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
