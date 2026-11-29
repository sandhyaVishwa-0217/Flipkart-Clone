
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styles from "./ProductDetailPage.module.css";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user, loading: authLoading } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/user/product-details/${id}`);

        const fetchedProduct = response.data.product;

        setProduct(fetchedProduct);
        setActiveImage(0);
        setQuantity(1);

        if (fetchedProduct.category === "clothing") {
          setSelectedSize("M");
        } else if (fetchedProduct.category === "footwear") {
          setSelectedSize("7");
        } else {
          setSelectedSize("");
        }
      } catch (error) {
        console.error("Fetch product error:", error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const showNotification = (message, type = "success") => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
    }, 2500);
  };

  const isOwnProduct =
    user &&
    product &&
    String(product.sellerId?._id || product.sellerId) === String(user._id);

  const handleAddToCart = async () => {
    if (authLoading) return;

    if (!user) {
      navigate("/login");
      return;
    }

    if (isOwnProduct) {
      showNotification("You cannot buy your own product.", "error");
      return;
    }

    if (!product || product.stock <= 0 || addingToCart) return;

    try {
      setAddingToCart(true);

      const response = await api.post(`/user/add-to-cart/${product._id}`, {
        quantity,
        selectedSize,
      });

      if (response.data.success) {
        showNotification(response.data.message || "Item added to cart!");
      }
    } catch (error) {
      console.error("Add to cart error:", error);

      showNotification(
        error.response?.data?.message || "Unable to add item to cart",
        "error"
      );
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = () => {
    if (authLoading) return;

    if (!user) {
      navigate("/login");
      return;
    }

    if (isOwnProduct) {
      showNotification("You cannot buy your own product.", "error");
      return;
    }

    if (!product || product.stock <= 0) return;

    navigate("/checkout", {
      state: {
        buyNow: true,
        product,
        quantity,
        selectedSize,
      },
    });
  };

  if (loading) {
    return <h2 className={styles.loadingText}>Loading product...</h2>;
  }

  if (!product) {
    return <h2 className={styles.loadingText}>Product not found</h2>;
  }

  const images = product.images?.length ? product.images : [""];

  const isSaree = /saree|sari/i.test(product.name || "");

  const sizeOptions = isSaree
    ? []
    : product.category === "clothing"
      ? ["XS", "S", "M", "L", "XL", "XXL"]
      : product.category === "footwear"
        ? ["6", "7", "8", "9", "10"]
        : [];

  return (
    <div className={styles.pageWrapper}>
      {showToast && (
        <div
          className={`${styles.cartToast} ${
            toastType === "error" ? styles.toastError : styles.toastSuccess
          }`}
        >
          <span className={styles.toastIcon}>
            {toastType === "error" ? "✕" : "✓"}
          </span>

          <span className={styles.toastText}>{toastMessage}</span>
        </div>
      )}

        <div className={styles.breadcrumb}>
        <span
          className={styles.breadcrumbLink}
          onClick={() => navigate("/")}
        >
          Home
        </span>

        <span className={styles.breadcrumbSep}>&gt;</span>

        <span
          className={styles.breadcrumbLink}
          onClick={() =>
            navigate(`/products?category=${encodeURIComponent(product.category)}`)
          }
        >
          {product.category}
        </span>

        <span className={styles.breadcrumbSep}>&gt;</span>

        <span className={styles.breadcrumbCurrent}>{product.name}</span>
      </div>

      <div className={styles.container}>
        <div className={styles.leftColumn}>
          <div className={styles.stickyWrapper}>
            <div className={styles.mainImageCard}>
              <img
                src={images[activeImage]}
                alt={product.name}
                className={styles.mainImage}
              />
            </div>

            <div className={styles.thumbnailStrip}>
              {images.map((imgUrl, index) => (
                <button
                  key={index}
                  className={`${styles.thumbnailBtn} ${
                    activeImage === index ? styles.thumbnailActive : ""
                  }`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1}`}
                >
                  <img
                    src={imgUrl}
                    alt={`Thumbnail ${index + 1}`}
                    className={styles.thumbnailImg}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.rightColumn}>
          <div className={styles.contentSection}>
            <h1 className={styles.productTitle}>{product.name}</h1>

            <div className={styles.priceContainer}>
              <span className={styles.currentPrice}>₹{product.price}</span>
            </div>

           

            <hr className={styles.divider} />

            <div className={styles.section}>
              <h2 className={styles.sectionHeading}>Product Description</h2>

              <p className={styles.descriptionText}>
                {product.description || "No description available"}
              </p>
            </div>

            <hr className={styles.divider} />
             <p className={styles.sellerInfo}>
              Seller: {product.sellerId?.name || "Seller not available"}
            </p>
            <hr className={styles.divider} />


            <div className={styles.section}>
              <h2 className={styles.sectionHeading}>Product Highlights</h2>

              <ul className={styles.highlightsList}>
                <li>
                  <strong>Category:</strong> {product.category}
                </li>

              </ul>
            </div>

            {sizeOptions.length > 0 && (
              <div className={styles.sizeContainer}>
                <h2 className={styles.sectionHeading}>Select Size</h2>

                <div className={styles.sizeOptions}>
                  {sizeOptions.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`${styles.sizeButton} ${
                        selectedSize === size ? styles.selectedSize : ""
                      }`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className={styles.quantityContainer}>
              <h2 className={styles.sectionHeading}>Quantity</h2>

              <div className={styles.quantityControls}>
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                >
                  −
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) => Math.min(product.stock, prev + 1))
                  }
                  disabled={quantity >= product.stock}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className={styles.actionButtonsContainer}>
            <div className={styles.actionButtonsBar}>
              <button
                className={styles.cartIconButton}
                aria-label="Add to Cart"
                onClick={handleAddToCart}
                disabled={authLoading || addingToCart || product.stock <= 0}
              >
                {addingToCart ? (
                  "..."
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    <line x1="12" y1="9" x2="16" y2="9"></line>
                    <line x1="14" y1="7" x2="14" y2="11"></line>
                  </svg>
                )}
              </button>

              <button
                className={styles.yellowBuyNowBtn}
                onClick={handleBuyNow}
                disabled={authLoading || product.stock <= 0}
              >
                <div className={styles.btnMainText}>Buy now</div>

                <div className={styles.btnSubText}>at ₹{product.price}</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
