import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  ShieldCheck,
  Smartphone,
  Wallet,
  CreditCard,
  ShoppingBag,
} from "lucide-react";
import api from "../../api/axios";
import styles from "./PaymentPage.module.css";

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    addressId,
    buyNow = false,
    products: selectedProducts = [],
  } = location.state || {};

  const [products, setProducts] = useState([]);
  const [address, setAddress] = useState(null);
  const [paymentMode, setPaymentMode] = useState("COD");
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!addressId) {
      navigate("/checkout", { replace: true });
      return;
    }

    const fetchPaymentDetails = async () => {
      try {
        setLoading(true);

        const addressResponse = await api.get("/user/get-addresses");

        if (!addressResponse.data.success) {
          throw new Error("Unable to fetch addresses");
        }

        const selectedAddress = addressResponse.data.addresses.find(
          (item) => String(item._id) === String(addressId),
        );

        if (!selectedAddress) {
          toast.error("Selected address not found.");
          navigate("/checkout", { replace: true });
          return;
        }

        setAddress(selectedAddress);

        if (buyNow) {
          if (!selectedProducts.length) {
            toast.error("No product selected for Buy Now.");
            navigate("/checkout", { replace: true });
            return;
          }

          const productResponses = await Promise.all(
            selectedProducts.map(async (item) => {
              const response = await api.get(
                `/user/product-details/${item.productId}`,
              );

              return {
                ...response.data.product,
                quantity: item.quantity,
                selectedSize: item.selectedSize || "",
              };
            }),
          );

          setProducts(productResponses);
        } else {
          const cartResponse = await api.get("/user/get-cart-products");

          if (cartResponse.data.success) {
            setProducts(cartResponse.data.products || []);
          }
        }
      } catch (error) {
        console.error("Payment Details Error:", error.response?.data || error);

        toast.error(
          error.response?.data?.message ||
            error.message ||
            "Unable to load payment details.",
        );

        navigate("/checkout", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentDetails();
  }, [addressId, buyNow, navigate]);

  useEffect(() => {
    if (!showSuccess) return;

    const timer = setTimeout(() => {
      navigate("/", { replace: true });
    }, 2000);

    return () => clearTimeout(timer);
  }, [showSuccess, navigate]);

  const totalProductPrice = products.reduce(
    (total, product) =>
      total + Number(product.price || 0) * Number(product.quantity || 1),
    0,
  );

  const deliveryFees = products.length > 0 ? 23 : 0;
  const totalAmount = totalProductPrice + deliveryFees;

  const handlePlaceOrder = async () => {
    if (!addressId || !address) {
      toast.error("Please select a delivery address.");
      navigate("/checkout");
      return;
    }

    if (!products.length) {
      toast.error("No products available for checkout.");
      navigate("/checkout");
      return;
    }

    try {
      setPlacingOrder(true);

      const response = await api.post("/user/place-order", {
        addressId,
        paymentMode,
        buyNow,
        products: products.map((product) => ({
          productId: product._id,
          quantity: product.quantity,
          selectedSize: product.selectedSize || "",
        })),
      });

      if (response.data.success) {
        setShowSuccess(true);
      } else {
        toast.error(response.data.message || "Unable to place order.");
      }
    } catch (error) {
      console.error("Place Order Error:", error.response?.data || error);

      toast.error(error.response?.data?.message || "Unable to place order.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading payment details...</div>;
  }

  if (!products.length || !address) {
    return (
      <div className={styles.empty}>
        <ShoppingBag size={42} />
        <h2>Unable to proceed with payment</h2>
        <button onClick={() => navigate("/checkout")}>Back to Checkout</button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.navbar}>
        <div className={styles.logo}>
          <span>f</span> Flipkart
        </div>
      </header>

      <main className={styles.paymentWrapper}>
        <div className={styles.paymentCard}>
          <div className={styles.header}>
            <button onClick={() => navigate("/checkout")}>
              <ArrowLeft size={20} />
            </button>

            <h2>Complete Payment</h2>

            <span className={styles.secure}>
              <ShieldCheck size={17} /> 100% Secure
            </span>
          </div>

          <div className={styles.paymentContent}>
            <section className={styles.left}>
              <h3 className={styles.sectionTitle}>Select Payment Method</h3>

              <div className={styles.paymentOptions}>
                <label
                  className={`${styles.paymentOption} ${paymentMode === "UPI" ? styles.selected : ""}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="UPI"
                    checked={paymentMode === "UPI"}
                    onChange={() => setPaymentMode("UPI")}
                  />
                  <div className={styles.optionIcon}>
                    <Smartphone size={22} />
                  </div>
                  <div className={styles.optionInfo}>
                    <strong>UPI</strong>
                    <p>Google Pay, PhonePe, Paytm</p>
                  </div>
                  <span className={styles.available}>Available</span>
                </label>

                <label
                  className={`${styles.paymentOption} ${paymentMode === "COD" ? styles.selected : ""}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={paymentMode === "COD"}
                    onChange={() => setPaymentMode("COD")}
                  />
                  <div className={styles.optionIcon}>
                    <Wallet size={22} />
                  </div>
                  <div className={styles.optionInfo}>
                    <strong>Cash on Delivery</strong>
                    <p>Pay when your order is delivered</p>
                  </div>
                  <span className={styles.available}>Available</span>
                </label>

                <label
                  className={`${styles.paymentOption} ${paymentMode === "CARD" ? styles.selected : ""}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="CARD"
                    checked={paymentMode === "CARD"}
                    onChange={() => setPaymentMode("CARD")}
                  />
                  <div className={styles.optionIcon}>
                    <CreditCard size={22} />
                  </div>
                  <div className={styles.optionInfo}>
                    <strong>Credit / Debit Card</strong>
                    <p>Visa, Mastercard, RuPay</p>
                  </div>
                  <span className={styles.available}>Available</span>
                </label>
              </div>

              <div className={styles.securityNote}>
                <ShieldCheck size={18} />
                Your order details are secure with us.
              </div>
            </section>

            <aside className={styles.right}>
              <div className={styles.priceDetails}>
                <h3>Price Details</h3>

                <div className={styles.priceRow}>
                  <span>Selling Price ({products.length} items)</span>
                  <span>₹{totalProductPrice.toLocaleString("en-IN")}</span>
                </div>

                <div className={styles.priceRow}>
                  <span>Delivery & Service Fees</span>
                  <span>₹{deliveryFees.toLocaleString("en-IN")}</span>
                </div>

                <div className={styles.totalRow}>
                  <strong>Total Amount</strong>
                  <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
                </div>
              </div>

              <div className={styles.orderButtonBox}>
                <div>
                  <small>Total Payable</small>
                  <h2>₹{totalAmount.toLocaleString("en-IN")}</h2>
                </div>

                <button onClick={handlePlaceOrder} disabled={placingOrder}>
                  {placingOrder ? "Placing Order..." : "Place Order"}
                </button>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {showSuccess && (
        <div className={styles.successOverlay}>
          <div className={styles.successMessage}>
            <div className={styles.successIcon}>
              <ShieldCheck size={38} />
            </div>
            <h2>Order Placed Successfully!</h2>
            <p>Your order has been confirmed.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentPage;
