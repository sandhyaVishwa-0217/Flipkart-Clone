import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AddressSection from "../../components/AddressSection/AddressSection";
import Card from "../../components/card/Card";
import PriceDetails from "../../components/priceDetail/PriceDetails";
import api from "../../api/axios";
import styles from "./cart.module.css";

const CartPage = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    try {
      const response = await api.get("/user/get-cart-products");

      if (response.data.success) {
        setProducts(response.data.products);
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

  const handlePlaceOrder = () => {
    if (!selectedAddress) {
      alert("Please select a delivery address.");
      return;
    }

    if (products.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    navigate("/checkout");
  };

  if (loading) {
    return <p>Loading cart...</p>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.left}>
        <AddressSection onAddressChange={setSelectedAddress} />

        <Card
          products={products}
          onUpdateQuantity={updateQuantity}
          onRemove={removeProduct}
          selectedAddress={selectedAddress}
          onPlaceOrder={handlePlaceOrder}
          placingOrder={false}
        />
      </div>

      <aside className={styles.right}>
        <PriceDetails products={products} />
      </aside>
    </div>
  );
};

export default CartPage;
