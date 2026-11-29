import { useEffect, useState } from "react";
import Categories from "../../components/Categories/Categories";
import Homeslider from "../../components/Homeslider/Homeslider";
import styles from "./HomePage.module.css";
import TopSection from "../../components/topSectioncontainer/TopSection";
import SuggestForYou from "../../components/SuggestForYou/SuggestForYou";
import api from "../../api/axios";

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/user/products");

        if (response.data.success) {
          setProducts(response.data.products || []);
        } else {
          setError("Products could not be loaded.");
        }
      } catch (error) {
        setError(error.response?.data?.message || "Failed to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const inDemandProducts = products.slice(0, 4);
  const exploreProducts = products.slice(4, 8);
  const suggestedProducts = products.slice(8, 16);

  return (
    <div className={styles.HomePage}>
      <Categories />
      <Homeslider />

      <TopSection
  title="In Demand"
  products={inDemandProducts}
  loading={loading}
  error={error}
  background="#e75106"
/>

<TopSection
  title="Explore More"
  products={exploreProducts}
  loading={loading}
  error={error}
  background="#294cfe"
/>

      {(loading || error || suggestedProducts.length > 0) && (
        <SuggestForYou
          products={suggestedProducts}
          loading={loading}
          error={error}
        />
      )}
    </div>
  );
};

export default HomePage;
