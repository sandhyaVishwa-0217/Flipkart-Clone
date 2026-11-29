import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AddressSection from "../../components/AddressSection/AddressSection";
import PriceDetails from "../../components/priceDetail/PriceDetails";
import api from "../../api/axios";
import styles from "./CheckOutPage.module.css";

const CheckOutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const buyNowData = location.state?.buyNow ? location.state : null;

  const [products, setProducts] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const fetchCheckoutProducts = async () => {
      try {
        setLoading(true);

        if (buyNowData) {
          const { product, quantity, selectedSize } = buyNowData;

          if (!product?._id || !quantity || quantity < 1) {
            setProducts([]);
            return;
          }

          setProducts([
            {
              ...product,
              quantity,
              selectedSize: selectedSize || "",
            },
          ]);

          return;
        }

        const response = await api.get("/user/get-cart-products");

        if (response.data.success) {
          setProducts(response.data.products || []);
        }
      } catch (error) {
        console.error("Fetch checkout products error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCheckoutProducts();
  }, [location.state]);

  useEffect(() => {
    if (!showPopup) return;

    const timer = setTimeout(() => {
      setShowPopup(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [showPopup]);

  const handleContinue = () => {
    if (!selectedAddress?._id) {
      setShowPopup(true);
      return;
    }

    navigate("/payment", {
      state: {
        addressId: selectedAddress._id,
        buyNow: !!buyNowData,
        products: products.map((product) => ({
          productId: product._id,
          quantity: product.quantity,
          selectedSize: product.selectedSize || "",
        })),
      },
    });
  };

  if (loading) {
    return <p className={styles.loading}>Loading checkout...</p>;
  }

  if (!products.length) {
    return (
      <div className={styles.empty}>
        <h2>
          {buyNowData ? "Product is not available" : "Your cart is empty"}
        </h2>

        <button onClick={() => navigate(buyNowData ? "/" : "/cart")}>
          {buyNowData ? "Back to Home" : "Back to Cart"}
        </button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {showPopup && <div className={styles.popup}>Please add your address</div>}

      <div className={styles.main}>
        <div className={styles.left}>
          <div className={styles.steps}>
            <div className={styles.step}>
              <span className={styles.completed}>✓</span>
              <p>Address</p>
            </div>

            <div className={styles.lineActive}></div>

            <div className={styles.step}>
              <span className={styles.active}>2</span>
              <strong>Order Summary</strong>
            </div>

            <div className={styles.line}></div>

            <div className={styles.step}>
              <span className={styles.pending}>3</span>
              <p>Payment</p>
            </div>
          </div>

          <section className={styles.addressSection}>
            <AddressSection
              onAddressChange={setSelectedAddress}
              returnTo="/checkout"
            />
          </section>

          <section className={styles.productSection}>
            <div className={styles.sectionHeading}>
              <h3>
                {buyNowData ? "Buy Now - Order Summary" : "Order Summary"}
              </h3>

              <span>{products.length} Items</span>
            </div>

            {products.map((product) => (
              <div className={styles.product} key={product._id}>
                <img
                  src={product.images?.[0] || product.image}
                  alt={product.name}
                />

                <div className={styles.productInfo}>
                  <h3>{product.name}</h3>

                  <p>Size: {product.selectedSize || "Not Applicable"}</p>

                  <p>Quantity: {product.quantity}</p>

                  <strong>₹{product.price * product.quantity}</strong>
                </div>
              </div>
            ))}
          </section>

          {/* Desktop buttons - left column ke bottom me */}
          <div className={`${styles.bottom} ${styles.bottomDesktop}`}>
            <button
              className={styles.backButton}
              onClick={() => (buyNowData ? navigate(-1) : navigate("/cart"))}
            >
              {buyNowData ? "Back to Product" : "Back to Cart"}
            </button>

            <button className={styles.continueButton} onClick={handleContinue}>
              Continue
            </button>
          </div>
        </div>

        <aside className={styles.right}>
          <PriceDetails products={products} />

          {/* Mobile buttons - PriceDetails ke neeche */}
          <div className={`${styles.bottom} ${styles.bottomMobile}`}>
            <button
              className={styles.backButton}
              onClick={() => (buyNowData ? navigate(-1) : navigate("/cart"))}
            >
              {buyNowData ? "Back to Product" : "Back to Cart"}
            </button>

            <button className={styles.continueButton} onClick={handleContinue}>
              Continue
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CheckOutPage;