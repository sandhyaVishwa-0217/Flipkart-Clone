
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import styles from "./Sellerdashboard.module.css";
import { Trash2, X, Pencil, Save } from "lucide-react";
import { toast } from "react-toastify";

const initialProductData = {
  name: "",
  category: "",
  description: "",
  images: [""],
  price: "",
  mfgCost: "",
  stock: "",
  brand: "",
  color: "",
  material: "",
  gender: "",
};

const initialEditData = {
  name: "",
  category: "",
  description: "",
  images: [""],
  price: "",
  mfgCost: "",
  brand: "",
  color: "",
  material: "",
  gender: "",
};

const toLower = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : value;

const normalizeProductText = (data) => ({
  ...data,
  name: data.name.trim(),
  category: toLower(data.category),
  description: data.description.trim(),
  brand: toLower(data.brand),
  color: toLower(data.color),
  material: toLower(data.material),
  gender: toLower(data.gender),
});

const Sellerdashboard = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [dashboard, setDashboard] = useState({});
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [productData, setProductData] = useState(initialProductData);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [productLoading, setProductLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [productToDelete, setProductToDelete] = useState(null);

  const [editingProduct, setEditingProduct] = useState(null);
  const [editData, setEditData] = useState(initialEditData);
  const [editLoading, setEditLoading] = useState(false);
  const [pendingEditIds, setPendingEditIds] = useState([]);

  const [stockDrafts, setStockDrafts] = useState({});

  const fetchSellerData = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardRes, productRes, orderRes] = await Promise.all([
        api.get("/seller/get-dashboard-data"),
        api.get("/seller/get-products"),
        api.get("/seller/get-orders"),
      ]);

      const fetchedProducts = productRes.data.products || [];

      setDashboard(dashboardRes.data.data || {});
      setProducts(fetchedProducts);
      setOrders(orderRes.data.orders || []);

      const stockValues = {};

      fetchedProducts.forEach((product) => {
        stockValues[product._id] = product.stock ?? 0;
      });

      setStockDrafts(stockValues);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load seller dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSellerData();
  }, []);

  const handleProductChange = (e) => {
    const { name, value } = e.target;

    const updatedValue =
      ["name", "description", "price", "mfgCost", "stock"].includes(name)
        ? value
        : toLower(value);

    setProductData((prev) => ({
      ...prev,
      [name]: updatedValue,
      ...(name === "category"
        ? {
            material: value === "clothing" ? prev.material : "",
            gender: ["clothing", "footwear"].includes(value)
              ? prev.gender
              : "",
          }
        : {}),
    }));

    setMessage("");
  };

  const handleImageChange = (index, value) => {
    setProductData((prev) => ({
      ...prev,
      images: prev.images.map((image, i) =>
        i === index ? value : image
      ),
    }));
  };

  const addImageField = () => {
    if (productData.images.length >= 5) return;

    setProductData((prev) => ({
      ...prev,
      images: [...prev.images, ""],
    }));
  };

  const removeImageField = (index) => {
    setProductData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();

    try {
      setProductLoading(true);
      setMessage("");
      setError("");

      if (
        !productData.name.trim() ||
        !productData.category ||
        !productData.description.trim() ||
        !productData.brand.trim() ||
        !productData.color.trim() ||
        (productData.category === "clothing" &&
          !productData.material.trim()) ||
        (["clothing", "footwear"].includes(productData.category) &&
          !productData.gender) ||
        productData.price === "" ||
        productData.mfgCost === "" ||
        productData.stock === "" ||
        !Number.isFinite(Number(productData.price)) ||
        !Number.isFinite(Number(productData.mfgCost)) ||
        !Number.isInteger(Number(productData.stock)) ||
        Number(productData.price) < 0 ||
        Number(productData.mfgCost) < 0 ||
        Number(productData.stock) < 0
      ) {
        toast.error("Please enter valid product details.");
        return;
      }

      const images = productData.images
        .map((image) => image.trim())
        .filter(Boolean);

      if (images.length === 0) {
        toast.error("Please enter at least one product image URL.");
        return;
      }

      if (images.length > 5) {
        toast.error("You can add maximum 5 product images.");
        return;
      }

      const normalizedData = normalizeProductText(productData);

      const payload = {
        ...normalizedData,
        images,
        price: Number(productData.price),
        mfgCost: Number(productData.mfgCost),
        stock: Number(productData.stock),
      };

      const response = await api.post(
        "/seller/create-product",
        payload
      );

      if (response.data.success) {
        toast.success(
          "Product submitted successfully. Waiting for admin approval."
        );

        setProductData(initialProductData);
        await fetchSellerData();
        setActiveTab("My Products");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create product. Please try again."
      );

      toast.error(
        err.response?.data?.message || "Unable to create product."
      );
    } finally {
      setProductLoading(false);
    }
  };

  const openEditModal = (product) => {
    if (pendingEditIds.includes(product._id)) {
      toast.info(
        "An edit request is already pending for this product."
      );
      return;
    }

    setEditingProduct(product);

    setEditData({
      name: product.name || "",
      category: toLower(product.category || ""),
      description: product.description || "",
      images:
        product.images?.length > 0
          ? [...product.images]
          : [""],
      price: product.price ?? "",
      mfgCost: product.mfgCost ?? "",
      brand: toLower(product.brand || ""),
      color: toLower(product.color || ""),
      material: toLower(product.material || ""),
      gender: toLower(product.gender || ""),
    });
  };

  const closeEditModal = () => {
    if (editLoading) return;

    setEditingProduct(null);
    setEditData(initialEditData);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    const updatedValue =
      ["name", "description", "price", "mfgCost"].includes(name)
        ? value
        : toLower(value);

    setEditData((prev) => ({
      ...prev,
      [name]: updatedValue,
      ...(name === "category"
        ? {
            material: value === "clothing" ? prev.material : "",
            gender: ["clothing", "footwear"].includes(value)
              ? prev.gender
              : "",
          }
        : {}),
    }));
  };

  const handleEditImageChange = (index, value) => {
    setEditData((prev) => ({
      ...prev,
      images: prev.images.map((image, i) =>
        i === index ? value : image
      ),
    }));
  };

  const addEditImageField = () => {
    if (editData.images.length >= 5) return;

    setEditData((prev) => ({
      ...prev,
      images: [...prev.images, ""],
    }));
  };

  const removeEditImageField = (index) => {
    setEditData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();

    if (!editingProduct) return;

    if (
      !editData.name.trim() ||
      !editData.category ||
      !editData.description.trim() ||
      !editData.brand.trim() ||
      !editData.color.trim() ||
      (editData.category === "clothing" &&
        !editData.material.trim()) ||
      (["clothing", "footwear"].includes(editData.category) &&
        !editData.gender) ||
      editData.price === "" ||
      editData.mfgCost === "" ||
      !Number.isFinite(Number(editData.price)) ||
      !Number.isFinite(Number(editData.mfgCost)) ||
      Number(editData.price) < 0 ||
      Number(editData.mfgCost) < 0
    ) {
      toast.error("Please enter valid product details.");
      return;
    }

    const images = editData.images
      .map((image) => image.trim())
      .filter(Boolean);

    if (images.length < 1 || images.length > 5) {
      toast.error("Please add between 1 and 5 product images.");
      return;
    }

    try {
      setEditLoading(true);

      const normalizedData = normalizeProductText(editData);

      const payload = {
        ...normalizedData,
        images,
        price: Number(editData.price),
        mfgCost: Number(editData.mfgCost),
      };

      const response = await api.put(
        `/seller/request-product-edit/${editingProduct._id}`,
        payload
      );

      if (response.data.success) {
        setPendingEditIds((prev) => [
          ...prev,
          editingProduct._id,
        ]);

        toast.success(
          "Edit request submitted. Product changes will apply after admin approval."
        );

        setEditingProduct(null);
        setEditData(initialEditData);
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Unable to submit product edit request."
      );
    } finally {
      setEditLoading(false);
    }
  };

  const handleStockUpdate = async (product) => {
    const newStock = Number(stockDrafts[product._id]);

    if (
      stockDrafts[product._id] === "" ||
      !Number.isInteger(newStock) ||
      newStock < 0
    ) {
      toast.error("Please enter a valid stock quantity.");
      return;
    }

    if (newStock === Number(product.stock ?? 0)) {
      toast.info("Stock quantity is already up to date.");
      return;
    }

    try {
      setActionLoading(product._id);

      const response = await api.put(
        `/seller/update-stock/${product._id}`,
        { stock: newStock }
      );

      if (response.data.success) {
        setProducts((prev) =>
          prev.map((item) =>
            item._id === product._id
              ? { ...item, stock: newStock }
              : item
          )
        );

        toast.success("Stock updated successfully.");
        await fetchSellerData();
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to update stock."
      );
    } finally {
      setActionLoading("");
    }
  };

  const handleOrderStatus = async (orderId, newStatus, type) => {
    try {
      setActionLoading(orderId);
      setError("");

      if (type === "payment") {
        await api.put("/seller/change-payment-status", {
          orderId,
          newStatus,
        });
      } else {
        await api.put("/seller/change-delivery-status", {
          orderId,
          newStatus,
        });
      }

      toast.success(
        type === "payment"
          ? "Payment status updated successfully."
          : "Delivery status updated successfully."
      );

      await fetchSellerData();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setActionLoading("");
    }
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;

    const productId = productToDelete._id;

    try {
      setActionLoading(productId);

      const response = await api.delete(
        `/seller/delete-product/${productId}`
      );

      if (response.data.success) {
        toast.success(
          response.data.message || "Product deleted successfully."
        );

        setProductToDelete(null);
        await fetchSellerData();
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to delete product."
      );
    } finally {
      setActionLoading("");
    }
  };

  const filteredData = (data, fields) => {
    const value = search.toLowerCase().trim();

    if (!value) return data;

    return data.filter((item) =>
      fields.some((field) =>
        String(field(item) ?? "")
          .toLowerCase()
          .includes(value)
      )
    );
  };

  const getOrderId = (order) =>
    String(order._id || "")
      .slice(-8)
      .toUpperCase();

  const getCustomerName = (order) =>
    order.user?.name || order.user?.fullName || "Customer";

  const getProductName = (order) =>
    order.product?.name || order.product?.title || "Product";

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    if (status === "delivered" || status === "paid") {
      return styles.approvedBadge;
    }

    if (status === "dispatched") {
      return styles.dispatchedBadge;
    }

    return styles.pendingBadge;
  };

  const getProductStatus = (product) => {
    const status = product.status?.toLowerCase();

    if (status === "rejected") return "Rejected";

    if (status === "approved" || product.approvedByAdmin) {
      return "Approved";
    }

    return "Pending";
  };

  const getProductStatusClass = (product) => {
    const status = getProductStatus(product);

    if (status === "Approved") return styles.approvedBadge;
    if (status === "Rejected") return styles.rejectedBadge;

    return styles.pendingBadge;
  };

  const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "My Products", icon: "▣" },
    { name: "Add Product", icon: "+" },
    { name: "Orders", icon: "♧" },
  ];

  const renderDashboard = () => (
    <>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span>Total Orders</span>
            <span className={styles.statIcon}>♧</span>
          </div>
          <h2>{dashboard.totalOrders || 0}</h2>
          <p>Orders received</p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span>Total Profit</span>
            <span className={styles.statIcon}>₹</span>
          </div>
          <h2>
            ₹{Number(dashboard.totalProfit || 0).toLocaleString("en-IN")}
          </h2>
          <p>Your total earnings</p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span>Total Products</span>
            <span className={styles.statIcon}>▣</span>
          </div>
          <h2>{dashboard.totalProducts || 0}</h2>
          <p>Listed products</p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span>Total Stock</span>
            <span className={styles.statIcon}>▤</span>
          </div>
          <h2>{dashboard.totalStock || 0}</h2>
          <p>Available inventory</p>
        </div>
      </div>

      <div className={styles.overviewGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h3>Order Overview</h3>
              <p>Track your order delivery status</p>
            </div>
            <button onClick={() => setActiveTab("Orders")}>
              View All
            </button>
          </div>

          <div className={styles.overviewNumbers}>
            <div>
              <span className={styles.orangeDot}></span>
              <div>
                <strong>{dashboard.totalPendingOrders || 0}</strong>
                <small>Pending</small>
              </div>
            </div>

            <div>
              <span className={styles.blueDot}></span>
              <div>
                <strong>{dashboard.totalDispatchedOrders || 0}</strong>
                <small>Dispatched</small>
              </div>
            </div>

            <div>
              <span className={styles.greenDot}></span>
              <div>
                <strong>{dashboard.totalDeliveredOrders || 0}</strong>
                <small>Delivered</small>
              </div>
            </div>
          </div>

          <div className={styles.progressTrack}>
            <div
              className={styles.progressApproved}
              style={{
                width: `${
                  dashboard.totalOrders
                    ? (dashboard.totalDeliveredOrders /
                        dashboard.totalOrders) *
                      100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h3>Inventory Overview</h3>
              <p>Your product inventory</p>
            </div>
            <button onClick={() => setActiveTab("My Products")}>
              View All
            </button>
          </div>

          <div className={styles.overviewNumbers}>
            <div>
              <span className={styles.greenDot}></span>
              <div>
                <strong>{products.length}</strong>
                <small>Products</small>
              </div>
            </div>

            <div>
              <span className={styles.orangeDot}></span>
              <div>
                <strong>{dashboard.totalStock || 0}</strong>
                <small>Total Stock</small>
              </div>
            </div>
          </div>

          <div className={styles.inventoryInfo}>
            Manage your listings and keep your stock updated.
          </div>
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>Recent Orders</h3>
            <p>Your latest customer orders</p>
          </div>
          <button onClick={() => setActiveTab("Orders")}>
            View All
          </button>
        </div>

        {orders.length === 0 ? (
          <div className={styles.emptyState}>
            No orders received yet.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Payment</th>
                  <th>Delivery</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((order) => (
                  <tr key={order._id}>
                    <td>#{getOrderId(order)}</td>
                    <td>{getCustomerName(order)}</td>
                    <td>{getProductName(order)}</td>
                    <td>
                      <span className={getStatusClass(order.payment_status)}>
                        {order.payment_status || "unpaid"}
                      </span>
                    </td>
                    <td>
                      <span className={getStatusClass(order.delivery_status)}>
                        {order.delivery_status || "booked"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>Your Products</h3>
            <p>Recently added products</p>
          </div>
          <button onClick={() => setActiveTab("My Products")}>
            View All
          </button>
        </div>

        {products.length === 0 ? (
          <div className={styles.emptyState}>
            No products added yet.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 5).map((product) => (
                  <tr key={product._id}>
                    <td>{product.name || "Product"}</td>
                    <td>{product.category || "—"}</td>
                    <td>₹{product.price ?? 0}</td>
                    <td>{product.stock ?? 0}</td>
                    <td>
                      <span className={getProductStatusClass(product)}>
                        {getProductStatus(product)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );

  const renderProducts = () => {
    const visibleProducts = filteredData(products, [
      (product) => product.name,
      (product) => product.category,
      (product) => product.description,
    ]);

    return (
      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>My Products</h3>
            <p>Manage your product listings and inventory</p>
          </div>

          <button onClick={() => setActiveTab("Add Product")}>
            + Add Product
          </button>
        </div>

        {visibleProducts.length === 0 ? (
          <div className={styles.emptyState}>
            No products found. Add your first product.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Manufacturing Cost</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {visibleProducts.map((product) => {
                  const isApproved =
                    getProductStatus(product) === "Approved";

                  const hasPendingEdit = pendingEditIds.includes(
                    product._id
                  );

                  return (
                    <tr key={product._id}>
                      <td>
                        <div className={styles.productCell}>
                          {(product.images?.[0] || product.image) && (
                            <img
                              src={product.images?.[0] || product.image}
                              alt={product.name}
                            />
                          )}
                          <strong>{product.name}</strong>
                        </div>
                      </td>

                      <td>{product.category || "—"}</td>
                      <td>₹{product.price ?? 0}</td>
                      <td>₹{product.mfgCost ?? 0}</td>

                      <td>
                        <div className={styles.stockControl}>
                          <input
                            type="number"
                            min="0"
                            value={
                              stockDrafts[product._id] ??
                              product.stock ??
                              0
                            }
                            disabled={
                              !isApproved ||
                              actionLoading === product._id
                            }
                            onChange={(e) =>
                              setStockDrafts((prev) => ({
                                ...prev,
                                [product._id]: e.target.value,
                              }))
                            }
                          />

                          <button
                            type="button"
                            title="Update stock"
                            onClick={() => handleStockUpdate(product)}
                            disabled={
                              !isApproved ||
                              actionLoading === product._id
                            }
                          >
                            <Save size={15} />
                          </button>
                        </div>
                      </td>

                      <td>
                        <span className={getProductStatusClass(product)}>
                          {getProductStatus(product)}
                        </span>

                        {hasPendingEdit && (
                          <small className={styles.editPendingText}>
                            Edit pending
                          </small>
                        )}
                      </td>

                      <td>
                        <div className={styles.productActions}>
                          <button
                            type="button"
                            className={styles.editProductButton}
                            onClick={() => openEditModal(product)}
                            disabled={
                              !isApproved ||
                              hasPendingEdit ||
                              actionLoading === product._id
                            }
                            title={
                              !isApproved
                                ? "Only approved products can be edited"
                                : hasPendingEdit
                                  ? "Edit request is pending"
                                  : "Edit product"
                            }
                          >
                            <Pencil size={14} />
                            <span>
                              {hasPendingEdit ? "Pending" : "Edit"}
                            </span>
                          </button>

                          <button
                            type="button"
                            className={styles.deleteProductButton}
                            onClick={() => setProductToDelete(product)}
                            disabled={actionLoading === product._id}
                          >
                            <Trash2 size={15} />
                            <span>
                              {actionLoading === product._id
                                ? "Deleting..."
                                : "Delete"}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderAddProduct = () => (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h3>Add New Product</h3>
          <p>Enter the details of the product you want to sell</p>
        </div>
      </div>

      <div className={styles.approvalNotice}>
        <div className={styles.noticeIcon}>i</div>
        <div>
          <strong>Important: Admin Verification Required</strong>
          <p>
            After submitting your product, it will be reviewed by our Admin
            team. Your product will only be visible on the Home Page after
            successful admin approval.
          </p>
          <span>
            Please wait for admin verification after submitting your product.
          </span>
        </div>
      </div>

      <form className={styles.productForm} onSubmit={handleCreateProduct}>
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label>Product Name *</label>
            <input
              type="text"
              name="name"
              placeholder="Enter product name"
              value={productData.name}
              onChange={handleProductChange}
              required
            />
          </div>

          <div className={styles.field}>
            <label>Category *</label>
            <select
              name="category"
              value={productData.category}
              onChange={handleProductChange}
              required
            >
              <option value="">Select Category</option>
              <option value="clothing">Clothing</option>
              <option value="footwear">Footwear</option>
              <option value="electronics">Electronics</option>
              <option value="kitchen">Kitchen</option>
              <option value="beauty">Beauty</option>
              <option value="bags & backpacks">Bags & Backpacks</option>
            </select>
          </div>

          <div className={styles.field}>
            <label>Brand *</label>
            <input
              type="text"
              name="brand"
              placeholder="Enter brand name"
              value={productData.brand}
              onChange={handleProductChange}
              required
            />
          </div>

          <div className={styles.field}>
            <label>Color *</label>
            <input
              type="text"
              name="color"
              placeholder="Enter product color"
              value={productData.color}
              onChange={handleProductChange}
              required
            />
          </div>

          {productData.category === "clothing" && (
            <div className={styles.field}>
              <label>Material *</label>
              <input
                type="text"
                name="material"
                placeholder="Enter material (Cotton, Silk, etc.)"
                value={productData.material}
                onChange={handleProductChange}
                required
              />
            </div>
          )}

          {["clothing", "footwear"].includes(productData.category) && (
            <div className={styles.field}>
              <label>Gender *</label>
              <select
                name="gender"
                value={productData.gender}
                onChange={handleProductChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="men">Men</option>
                <option value="women">Women</option>
              </select>
            </div>
          )}

          <div className={styles.field}>
            <label>Selling Price (₹) *</label>
            <input
              type="number"
              name="price"
              min="0"
              placeholder="Enter selling price"
              value={productData.price}
              onChange={handleProductChange}
              required
            />
          </div>

          <div className={styles.field}>
            <label>Manufacturing Cost (₹) *</label>
            <input
              type="number"
              name="mfgCost"
              min="0"
              placeholder="Enter manufacturing cost"
              value={productData.mfgCost}
              onChange={handleProductChange}
              required
            />
          </div>

          <div className={styles.field}>
            <label>Available Stock *</label>
            <input
              type="number"
              name="stock"
              min="0"
              placeholder="Enter stock quantity"
              value={productData.stock}
              onChange={handleProductChange}
              required
            />
          </div>

          <div className={styles.field}>
            <label>Product Images * (Maximum 5)</label>

            {productData.images.map((image, index) => (
              <div className={styles.imageUrlRow} key={index}>
                <input
                  type="url"
                  placeholder={`Paste image URL ${index + 1}`}
                  value={image}
                  onChange={(e) =>
                    handleImageChange(index, e.target.value)
                  }
                  required={index === 0}
                />

                {productData.images.length > 1 && (
                  <button
                    type="button"
                    className={styles.removeImageButton}
                    onClick={() => removeImageField(index)}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}

            {productData.images.length < 5 && (
              <button
                type="button"
                className={styles.addImageButton}
                onClick={addImageField}
              >
                + Add Another Image
              </button>
            )}
          </div>
        </div>

        <div className={styles.field}>
          <label>Product Description *</label>
          <textarea
            name="description"
            rows="5"
            placeholder="Describe your product..."
            value={productData.description}
            onChange={handleProductChange}
            required
          />
        </div>

        {error && (
          <div className={styles.errorMessage}>{error}</div>
        )}

        {message && (
          <div className={styles.successMessage}>{message}</div>
        )}

        <div className={styles.formFooter}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => {
              setProductData(initialProductData);
              setError("");
              setMessage("");
              setActiveTab("My Products");
            }}
            disabled={productLoading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={productLoading}
          >
            {productLoading ? "Submitting..." : "Submit for Approval"}
          </button>
        </div>
      </form>
    </div>
  );

  const renderOrders = () => {
    const visibleOrders = filteredData(orders, [
      (order) => getOrderId(order),
      (order) => getCustomerName(order),
      (order) => getProductName(order),
      (order) => order.payment_status,
      (order) => order.delivery_status,
    ]);

    return (
      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>Customer Orders</h3>
            <p>Manage payment and delivery status</p>
          </div>

          <span className={styles.countBadge}>
            {orders.length} Orders
          </span>
        </div>

        {visibleOrders.length === 0 ? (
          <div className={styles.emptyState}>No orders found.</div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Date</th>
                  <th>Payment Status</th>
                  <th>Delivery Status</th>
                </tr>
              </thead>

              <tbody>
                {visibleOrders.map((order) => (
                  <tr key={order._id}>
                    <td>#{getOrderId(order)}</td>
                    <td>{getCustomerName(order)}</td>
                    <td>{getProductName(order)}</td>
                    <td>{formatDate(order.createdAt)}</td>

                    <td>
                      <select
                        className={styles.statusSelect}
                        value={order.payment_status || "unpaid"}
                        disabled={actionLoading === order._id}
                        onChange={(e) =>
                          handleOrderStatus(
                            order._id,
                            e.target.value,
                            "payment"
                          )
                        }
                      >
                        <option value="unpaid">Unpaid</option>
                        <option value="paid">Paid</option>
                      </select>
                    </td>

                    <td>
                      <select
                        className={styles.statusSelect}
                        value={order.delivery_status || "booked"}
                        disabled={actionLoading === order._id}
                        onChange={(e) =>
                          handleOrderStatus(
                            order._id,
                            e.target.value,
                            "delivery"
                          )
                        }
                      >
                        <option value="booked">Booked</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const pageTitles = {
    Dashboard: "Dashboard",
    "My Products": "My Products",
    "Add Product": "Add Product",
    Orders: "Manage Orders",
  };

  return (
    <div className={styles.sellerContainer}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>F</div>
          <div>
            <h2>Flipkart</h2>
            <span>Seller Panel</span>
          </div>
        </div>

        <div className={styles.menuLabel}>MENU</div>

        <nav className={styles.nav}>
          <button
            className={styles.navItem}
            onClick={() => navigate("/")}
          >
            <span className={styles.navIcon}>⌂</span>
            Home
          </button>

          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`${styles.navItem} ${
                activeTab === item.name ? styles.active : ""
              }`}
              onClick={() => {
                setActiveTab(item.name);
                setSearch("");
                setError("");
                setMessage("");
              }}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {item.name}

              {item.name === "Orders" && orders.length > 0 && (
                <span className={styles.menuCount}>
                  {orders.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.sellerAvatar}>S</div>
          <div>
            <strong>Seller Account</strong>
            <span>Approved Seller</span>
          </div>
        </div>
      </aside>

      <main className={styles.mainContent}>
        <header className={styles.topBar}>
          <div>
            <h1>{pageTitles[activeTab]}</h1>
            <p>
              Welcome back! Here's what's happening with your store.
            </p>
          </div>

          <div className={styles.topActions}>
            {activeTab !== "Dashboard" &&
              activeTab !== "Add Product" && (
                <input
                  type="search"
                  placeholder={`Search ${activeTab.toLowerCase()}...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              )}

            <button
              className={styles.refreshButton}
              onClick={fetchSellerData}
              disabled={loading}
            >
              ↻ <span>Refresh</span>
            </button>
          </div>
        </header>

        {error && activeTab !== "Add Product" && (
          <div className={styles.errorMessage}>{error}</div>
        )}

        {loading ? (
          <div className={styles.loadingState}>
            Loading seller dashboard...
          </div>
        ) : (
          <>
            {activeTab === "Dashboard" && renderDashboard()}
            {activeTab === "My Products" && renderProducts()}
            {activeTab === "Add Product" && renderAddProduct()}
            {activeTab === "Orders" && renderOrders()}
          </>
        )}
      </main>

      {editingProduct && (
        <div
          className={styles.editModalOverlay}
          onClick={closeEditModal}
        >
          <div
            className={styles.editModal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.editModalHeader}>
              <div>
                <h3>Edit Product</h3>
                <p>
                  Changes will be applied only after admin approval.
                </p>
              </div>

              <button
                type="button"
                className={styles.closeEditModal}
                onClick={closeEditModal}
                disabled={editLoading}
              >
                <X size={20} />
              </button>
            </div>

            <div className={styles.editApprovalNotice}>
              Your existing product will remain live until the admin
              approves this edit request.
            </div>

            <form onSubmit={handleEditProduct}>
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label>Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={editData.name}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label>Category *</label>
                  <select
                    name="category"
                    value={editData.category}
                    onChange={handleEditChange}
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="clothing">Clothing</option>
                    <option value="footwear">Footwear</option>
                    <option value="electronics">Electronics</option>
                    <option value="kitchen">Kitchen</option>
                    <option value="beauty">Beauty</option>
                    <option value="bags & backpacks">
                      Bags & Backpacks
                    </option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label>Brand *</label>
                  <input
                    type="text"
                    name="brand"
                    placeholder="Enter brand name"
                    value={editData.brand}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label>Color *</label>
                  <input
                    type="text"
                    name="color"
                    placeholder="Enter product color"
                    value={editData.color}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                {editData.category === "clothing" && (
                  <div className={styles.field}>
                    <label>Material *</label>
                    <input
                      type="text"
                      name="material"
                      placeholder="Enter material (Cotton, Silk, etc.)"
                      value={editData.material}
                      onChange={handleEditChange}
                      required
                    />
                  </div>
                )}

                {["clothing", "footwear"].includes(editData.category) && (
                  <div className={styles.field}>
                    <label>Gender *</label>
                    <select
                      name="gender"
                      value={editData.gender}
                      onChange={handleEditChange}
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="men">Men</option>
                      <option value="women">Women</option>
                    </select>
                  </div>
                )}

                <div className={styles.field}>
                  <label>Selling Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    value={editData.price}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label>Manufacturing Cost (₹) *</label>
                  <input
                    type="number"
                    name="mfgCost"
                    min="0"
                    value={editData.mfgCost}
                    onChange={handleEditChange}
                    required
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label>Product Images * (Maximum 5)</label>

                {editData.images.map((image, index) => (
                  <div className={styles.imageUrlRow} key={index}>
                    <input
                      type="url"
                      placeholder={`Paste image URL ${index + 1}`}
                      value={image}
                      onChange={(e) =>
                        handleEditImageChange(index, e.target.value)
                      }
                      required={index === 0}
                    />

                    {editData.images.length > 1 && (
                      <button
                        type="button"
                        className={styles.removeImageButton}
                        onClick={() => removeEditImageField(index)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}

                {editData.images.length < 5 && (
                  <button
                    type="button"
                    className={styles.addImageButton}
                    onClick={addEditImageField}
                  >
                    + Add Another Image
                  </button>
                )}
              </div>

              <div className={styles.field}>
                <label>Product Description *</label>
                <textarea
                  name="description"
                  rows="4"
                  value={editData.description}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className={styles.editModalFooter}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeEditModal}
                  disabled={editLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={editLoading}
                >
                  {editLoading
                    ? "Submitting..."
                    : "Submit for Approval"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {productToDelete && (
        <div
          className={styles.deleteModalOverlay}
          onClick={() => {
            if (!actionLoading) setProductToDelete(null);
          }}
        >
          <div
            className={styles.deleteModal}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={styles.closeDeleteModal}
              onClick={() => setProductToDelete(null)}
              disabled={Boolean(actionLoading)}
            >
              <X size={20} />
            </button>

            <div className={styles.deleteModalIcon}>
              <Trash2 size={25} />
            </div>

            <h3>Delete Product?</h3>

            <p>
              Are you sure you want to delete{" "}
              <strong>{productToDelete.name}</strong>? This action
              cannot be undone.
            </p>

            <div className={styles.deleteModalActions}>
              <button
                type="button"
                className={styles.cancelDeleteButton}
                onClick={() => setProductToDelete(null)}
                disabled={Boolean(actionLoading)}
              >
                Cancel
              </button>

              <button
                type="button"
                className={styles.confirmDeleteButton}
                onClick={handleDeleteProduct}
                disabled={Boolean(actionLoading)}
              >
                {actionLoading === productToDelete._id
                  ? "Deleting..."
                  : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sellerdashboard;
