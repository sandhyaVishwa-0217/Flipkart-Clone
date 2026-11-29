import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import styles from "./ProductListingPage.module.css";
import Filter from "../../components/filter/Filter";
import SortBy from "../../components/sort/SortBy";
import ProductCard from "../../components/Product/ProductCard";
import api from "../../api/axios";
import Categories from "../../components/Categories/Categories.jsx";
import MobileFilterSortBar from "../../components/MobileFilterSortBar/MobileFilterSortBar";

const initialFilters = {
  brands: [],
  colors: [],
  minPrice: "",
  maxPrice: "",
  availability: [],
  materials: [],
  genders: [],
};

const ProductListingPage = () => {
  const [searchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category");
  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);

  const PRODUCTS_PER_PAGE = 12;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/user/products");
        setProducts(response.data.products || []);
      } catch (error) {
        console.log("Products fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categoryProducts = selectedCategory
    ? products.filter(
        (product) =>
          product.category?.toLowerCase() === selectedCategory.toLowerCase(),
      )
    : products;

  const isClothingCategory =
    selectedCategory?.toLowerCase() === "clothing" ||
    (categoryProducts.length > 0 &&
      categoryProducts.every(
        (product) => product.category?.toLowerCase() === "clothing",
      ));

  const isFootwearCategory =
    selectedCategory?.toLowerCase() === "footwear" ||
    (categoryProducts.length > 0 &&
      categoryProducts.every(
        (product) => product.category?.toLowerCase() === "footwear",
      ));

  const showGenderFilter = isClothingCategory || isFootwearCategory;

  const searchedProducts = categoryProducts.filter((product) => {
    if (!searchQuery) return true;

    const searchableText = [
      product.name,
      product.title,
      product.productName,
      product.brand,
      product.category,
      product.description,
      product.color,
      product.material,
      product.subCategory,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const searchWords = searchQuery.split(/\s+/);

    return searchWords.every((word) => searchableText.includes(word));
  });

  const filteredProducts = searchedProducts.filter((product) => {
    if (
      filters.brands.length > 0 &&
      !filters.brands.includes(product.brand?.trim())
    ) {
      return false;
    }

    if (
      filters.colors.length > 0 &&
      !filters.colors.includes(product.color?.trim())
    ) {
      return false;
    }

    if (
      filters.minPrice !== "" &&
      Number(product.price) < Number(filters.minPrice)
    ) {
      return false;
    }

    if (
      filters.maxPrice !== "" &&
      Number(product.price) > Number(filters.maxPrice)
    ) {
      return false;
    }

    if (filters.availability.length > 0) {
      const inStock = Number(product.stock) > 0;

      const matchesAvailability =
        (filters.availability.includes("In Stock") && inStock) ||
        (filters.availability.includes("Out of Stock") && !inStock);

      if (!matchesAvailability) {
        return false;
      }
    }

    if (
      isClothingCategory &&
      filters.materials.length > 0 &&
      !filters.materials.includes(product.material?.trim())
    ) {
      return false;
    }

    if (
      showGenderFilter &&
      filters.genders.length > 0 &&
      !filters.genders.includes(product.gender?.toLowerCase())
    ) {
      return false;
    }

    return true;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === "lowToHigh") {
      return Number(a.price) - Number(b.price);
    }

    if (sortOrder === "highToLow") {
      return Number(b.price) - Number(a.price);
    }

    return 0;
  });

  const totalPages = Math.ceil(sortedProducts.length / PRODUCTS_PER_PAGE);

  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;

  const visibleProducts = sortedProducts.slice(
    startIndex,
    startIndex + PRODUCTS_PER_PAGE,
  );

  const activeFilterCount =
    filters.brands.length +
    filters.colors.length +
    filters.availability.length +
    filters.materials.length +
    filters.genders.length +
    (filters.minPrice !== "" ? 1 : 0) +
    (filters.maxPrice !== "" ? 1 : 0);

  useEffect(() => {
    setFilters(initialFilters);
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortOrder]);

  return (
    <>
      <Categories />

      <MobileFilterSortBar
        filters={filters}
        setFilters={setFilters}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        searchedProducts={searchedProducts}
        isClothingCategory={isClothingCategory}
        showGenderFilter={showGenderFilter}
        activeFilterCount={activeFilterCount}
      />

      <div className={styles.mainContainer}>
        <div className={styles.leftsidebar}>
          <Filter
            products={searchedProducts}
            filters={filters}
            setFilters={setFilters}
            isClothingCategory={isClothingCategory}
            showGenderFilter={showGenderFilter}
          />
        </div>

        <div className={styles.rightSection}>
          <div className={styles.showResult}>
            <p>
              Showing {filteredProducts.length} results
              {searchQuery && ` for "${searchQuery}"`}
              {!searchQuery && selectedCategory && ` for "${selectedCategory}"`}
            </p>
          </div>

          <SortBy sortOrder={sortOrder} setSortOrder={setSortOrder} />

          <div className={styles.ProductList}>
            {loading ? (
              <p>Loading products...</p>
            ) : sortedProducts.length === 0 ? (
              <div className={styles.noProducts}>
                <h2>No Products Found</h2>
                <p>
                  {searchQuery
                    ? `No products found for "${searchQuery}". Try another search.`
                    : "No products match your selected filters. Try changing or clearing your filters."}
                </p>
              </div>
            ) : (
              visibleProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))
            )}
          </div>

          {!loading && totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                onClick={() => setCurrentPage((prev) => prev - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    key={page}
                    className={currentPage === page ? styles.activePage : ""}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProductListingPage;