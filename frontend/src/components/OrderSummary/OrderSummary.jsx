import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./OrderSummary.module.css";
import PriceDetails from "../priceDetail/PriceDetails";
import Card from "../card/Card";
import SavedAddress from "../SavedAddress/SavedAddress";
import api from "../../api/axios";

const OrderSummary = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  const fetchCart = async () => {
    try {
      const response = await api.get("/user/get-cart-products");

      if (response.data.success) {
        setProducts(response.data.products || []);
      }
    } catch (error) {
      console.error("Fetch cart error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (productId, quantity) => {
    try {
      const response = await api.put(`/user/update-cart-product/${productId}`, {
        quantity,
      });

      if (response.data.success) {
        await fetchCart();
      }
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update quantity");
    }
  };

  const removeProduct = async (productId) => {
    try {
      const response = await api.delete(`/user/remove-from-cart/${productId}`);

      if (response.data.success) {
        await fetchCart();
      }
    } catch (error) {
      alert(error.response?.data?.message || "Unable to remove product");
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      alert("Please select a delivery address.");
      return;
    }

    if (!products.length) {
      alert("Your cart is empty.");
      return;
    }

    try {
      setPlacingOrder(true);

      const response = await api.post("/user/place-order", {
        addressId: selectedAddress._id,
        paymentMode: "COD",
      });

      if (response.data.success) {
        alert("Order placed successfully!");
        navigate("/orders");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Unable to place order");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return <p>Loading checkout...</p>;
  }

  if (!products.length) {
    return (
      <div className={styles.container}>
        <p>Your cart is empty.</p>
        <button onClick={() => navigate("/cart")}>Back to Cart</button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.left}>
        <SavedAddress onAddressChange={setSelectedAddress} />

        <Card
          products={products}
          onUpdateQuantity={updateQuantity}
          onRemove={removeProduct}
          selectedAddress={selectedAddress}
          onPlaceOrder={handlePlaceOrder}
          placingOrder={placingOrder}
        />

        <button type="button" onClick={() => navigate("/cart")}>
          Back to Cart
        </button>
      </div>

      <aside className={styles.right}>
        <PriceDetails products={products} />
      </aside>
    </div>
  );
};

export default OrderSummary;
