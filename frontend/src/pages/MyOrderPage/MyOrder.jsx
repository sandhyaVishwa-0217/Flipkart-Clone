import { useEffect, useMemo, useState } from "react";
import styles from "./MyOrder.module.css";
import { FaSearch } from "react-icons/fa";
import { FiFilter, FiX } from "react-icons/fi";
import api from "../../api/axios";
import { Link, useNavigate } from "react-router-dom";


const statusOptions = ["On the way", "Delivered"];
const timeOptions = ["Last 30 days", "2025"];

const getOrderDate = (dateString) => {
  if (!dateString) return null;

  const [day, month, year] = dateString.split("/");
  return new Date(Number(year), Number(month) - 1, Number(day));
};

export default function MyOrder() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const navigate = useNavigate();

  const handleProductClick = (product) => {
    const productId = product.productId?._id || product.productId || product.id;

    if (!productId) {
      alert("Product details not available.");
      return;
    }

    navigate(`/product/${productId}`);
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await api.get("/user/get-orders");

        if (res.data.success) {
          setOrders(res.data.orders || []);
        } else {
          setError(res.data.message || "Unable to fetch orders.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Something went wrong while fetching orders.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    document.body.style.overflow = showFilterSheet ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [showFilterSheet]);

  const handleStatusChange = (status) => {
    setSelectedStatus((prev) => (prev === status ? "" : status));
  };

  const handleTimeChange = (time) => {
    setSelectedTime((prev) => (prev === time ? "" : time));
  };

  const clearFilters = () => {
    setSelectedStatus("");
    setSelectedTime("");
  };

  const activeFilterCount = (selectedStatus ? 1 : 0) + (selectedTime ? 1 : 0);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const orderDate = getOrderDate(order.orderDate);
      const currentDate = new Date();

      const matchesSearch =
        !appliedSearch ||
        order.products?.some((product) => {
          const productName =
            product.name ||
            product.productName ||
            product.productId?.name ||
            "";

          return productName
            .toString()
            .toLowerCase()
            .includes(appliedSearch.toLowerCase().trim());
        });

      const matchesStatus =
        !selectedStatus ||
        (selectedStatus === "On the way"
          ? ["Confirmed", "Dispatched"].includes(order.status)
          : order.status === selectedStatus);

      let matchesTime = true;

      if (selectedTime === "Last 30 days") {
        const difference = orderDate
          ? (currentDate.getTime() - orderDate.getTime()) /
            (1000 * 60 * 60 * 24)
          : -1;

        matchesTime = difference >= 0 && difference <= 30;
      }

      if (selectedTime === "2025") {
        matchesTime = orderDate?.getFullYear() === 2025;
      }

      return matchesSearch && matchesStatus && matchesTime;
    });
  }, [orders, appliedSearch, selectedStatus, selectedTime]);

  return (
    <div className={styles.container}>
      <div className={styles.breadcrumb}>
        <Link to="/">Home</Link>
        <span>&gt;</span>
        <Link to="/profile">My Account</Link>
        <span>&gt;</span>
        <span>My Orders</span>
      </div>

      <div className={styles.wrapper}>
        <aside className={styles.sidebar}>
          <h2>Filters</h2>

          <div className={styles.filterSection}>
            <h3>ORDER STATUS</h3>

            {statusOptions.map((status) => (
              <label key={status}>
                <input
                  type="checkbox"
                  checked={selectedStatus === status}
                  onChange={() => handleStatusChange(status)}
                />
                {status}
              </label>
            ))}
          </div>

          <div className={styles.filterSection}>
            <h3>ORDER TIME</h3>

            {timeOptions.map((time) => (
              <label key={time}>
                <input
                  type="checkbox"
                  checked={selectedTime === time}
                  onChange={() => handleTimeChange(time)}
                />
                {time}
              </label>
            ))}
          </div>
        </aside>

        <section className={styles.content}>
          <div className={styles.searchRow}>
            <form
              className={styles.searchBox}
              onSubmit={(e) => {
                e.preventDefault();
                setAppliedSearch(search.trim());
              }}
            >
              <input
                type="text"
                placeholder="Search your orders here"
                value={search}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearch(value);

                  if (!value.trim()) {
                    setAppliedSearch("");
                  }
                }}
              />

              <button type="submit">
                <FaSearch />
                Search Orders
              </button>
            </form>

            <button
              type="button"
              className={styles.mobileFilterButton}
              onClick={() => setShowFilterSheet(true)}
            >
              <FiFilter />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className={styles.filterBadge}>{activeFilterCount}</span>
              )}
            </button>
          </div>

          {loading ? (
            <div className={styles.message}>Loading your orders...</div>
          ) : error ? (
            <div className={styles.message}>{error}</div>
          ) : filteredOrders.length === 0 ? (
            <div className={styles.message}>No orders found.</div>
          ) : (
            <div className={styles.orderList}>
              {filteredOrders.flatMap((order) =>
                order.products.map((product, index) => (
                  <div
                    className={styles.orderCard}
                    key={`${order.orderId}-${product.id || index}`}
                    onClick={() => handleProductClick(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleProductClick(product);
                      }
                    }}
                  >
                    <div className={styles.imageBox}>
                      <img src={product.image} alt={product.name} />
                    </div>

                    <div className={styles.productDetails}>
                      <h3>{product.name}</h3>

                      {product.category && (
                        <p>
                          Category: <span>{product.category}</span>
                        </p>
                      )}

                      {product.selectedSize && (
                        <p>
                          Size: <span>{product.selectedSize}</span>
                        </p>
                      )}

                      <p>
                        Quantity: <span>{product.quantity}</span>
                      </p>
                    </div>

                    <div className={styles.price}>
                      <h3>{product.price}</h3>
                    </div>

                    <div className={styles.status}>
                      <div className={styles.statusTitle}>
                        <span
                          className={
                            order.status === "Delivered"
                              ? styles.greenDot
                              : order.status === "Cancelled" ||
                                  order.status === "Returned"
                                ? styles.redDot
                                : styles.orangeDot
                          }
                        />

                        <h3>
                          {order.status} on{" "}
                          {order.status === "Delivered"
                            ? order.deliveryDate
                            : order.orderDate}
                        </h3>
                      </div>

                      {order.status !== "Delivered" && (
                        <p>
                          {order.status === "Cancelled" ||
                          order.status === "Returned"
                            ? `Your order has been ${order.status.toLowerCase()}.`
                            : `Expected delivery by ${order.deliveryDate}`}
                        </p>
                      )}
                    </div>
                  </div>
                )),
              )}
            </div>
          )}
        </section>
      </div>

      {showFilterSheet && (
        <>
          <div
            className={styles.backdrop}
            onClick={() => setShowFilterSheet(false)}
          />

          <div className={styles.filterSheet}>
            <div className={styles.sheetHandle} />

            <div className={styles.sheetHeader}>
              <h3>Filters</h3>

              <div className={styles.sheetHeaderActions}>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    className={styles.clearBtn}
                    onClick={clearFilters}
                  >
                    Clear All
                  </button>
                )}

                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setShowFilterSheet(false)}
                >
                  <FiX />
                </button>
              </div>
            </div>

            <div className={styles.sheetBody}>
              <div className={styles.sheetSection}>
                <h3>ORDER STATUS</h3>

                {statusOptions.map((status) => (
                  <label key={status}>
                    <input
                      type="checkbox"
                      checked={selectedStatus === status}
                      onChange={() => handleStatusChange(status)}
                    />
                    {status}
                  </label>
                ))}
              </div>

              <div className={styles.sheetSection}>
                <h3>ORDER TIME</h3>

                {timeOptions.map((time) => (
                  <label key={time}>
                    <input
                      type="checkbox"
                      checked={selectedTime === time}
                      onChange={() => handleTimeChange(time)}
                    />
                    {time}
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.sheetFooter}>
              <button
                type="button"
                className={styles.applyBtn}
                onClick={() => setShowFilterSheet(false)}
              >
                Apply
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
