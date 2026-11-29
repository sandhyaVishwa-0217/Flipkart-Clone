import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import styles from "./Admin.module.css";

const Admin = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [applications, setApplications] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [editRequests, setEditRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedEditRequest, setSelectedEditRequest] = useState(null);
  const [selectedSeller, setSelectedSeller] = useState(null);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError("");

      const [sellerRes, applicationRes, userRes, productRes, editRequestRes] =
        await Promise.all([
          api.get("/admin/get-all-sellers"),
          api.get("/admin/seller-applications"),
          api.get("/admin/get-all-users"),
          api.get("/admin/get-all-products"),
          api.get("/admin/product-edit-requests"),
        ]);

      setSellers(sellerRes.data.sellers || []);
      setApplications(applicationRes.data.applications || []);
      setUsers(userRes.data.users || []);
      setProducts(productRes.data.products || []);

      setEditRequests(
        editRequestRes.data.requests || editRequestRes.data.editRequests || [],
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load admin dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleSellerApplicationAction = async (applicationId, action) => {
    try {
      setActionLoading(applicationId);

      if (action === "approve") {
        await api.post("/admin/approve-seller-application", {
          applicationId,
        });
      } else {
        await api.post("/admin/reject-seller-application", {
          applicationId,
        });
      }

      await fetchAdminData();
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to update seller application.",
      );
    } finally {
      setActionLoading("");
    }
  };

  const handleProductAction = async (productId, action) => {
    try {
      setActionLoading(productId);

      if (action === "approve") {
        await api.post("/admin/approve-product", { productId });
      } else {
        await api.post("/admin/reject-product", { productId });
      }

      setSelectedProduct(null);
      await fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || "Product update failed.");
    } finally {
      setActionLoading("");
    }
  };

  const handleEditRequestAction = async (requestId, action) => {
    try {
      setActionLoading(requestId);

      if (action === "approve") {
        await api.put(`/admin/approve-product-edit/${requestId}`);
      } else {
        await api.put(`/admin/reject-product-edit/${requestId}`);
      }

      setSelectedEditRequest(null);
      await fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update edit request.");
    } finally {
      setActionLoading("");
    }
  };

  const approvedSellers = sellers.filter((seller) => seller.isApprovedByAdmin);
  console.log(approvedSellers);

  const pendingApplications = applications.filter(
    (application) => application.status?.toLowerCase() === "pending",
  );

  const approvedProducts = products.filter(
    (product) => product.approvedByAdmin === true,
  );

  const pendingProducts = products.filter(
    (product) =>
      product.approvedByAdmin !== true &&
      product.status?.toLowerCase() !== "rejected",
  );

  const rejectedProducts = products.filter(
    (product) => product.status?.toLowerCase() === "rejected",
  );

  const pendingEditRequests = editRequests.filter(
    (request) => request.status?.toLowerCase() === "pending",
  );

  const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Sellers", icon: "♙" },
    { name: "Users", icon: "♧" },
    { name: "Products", icon: "▣" },
    { name: "Edit Requests", icon: "✎" },
  ];

  const filteredData = (data, fields) => {
    const value = search.toLowerCase().trim();

    if (!value) return data;

    return data.filter((item) =>
      fields.some((field) =>
        String(item[field] || "")
          .toLowerCase()
          .includes(value),
      ),
    );
  };

  const getProductStatus = (product) => {
    if (product.status) return product.status;

    return product.approvedByAdmin ? "Approved" : "Pending";
  };

  const renderDashboard = () => (
    <>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span>Total Users</span>
            <span className={styles.statIcon}>♧</span>
          </div>
          <h2>{users.length}</h2>
          <p>Registered customers</p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span>Total Sellers</span>
            <span className={styles.statIcon}>♙</span>
          </div>
          <h2>{sellers.length}</h2>
          <p>{approvedSellers.length} approved sellers</p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span>Total Products</span>
            <span className={styles.statIcon}>▣</span>
          </div>
          <h2>{products.length}</h2>
          <p>{approvedProducts.length} approved products</p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span>Pending Approvals</span>
            <span className={styles.statIcon}>◷</span>
          </div>
          <h2>
            {pendingApplications.length +
              pendingProducts.length +
              pendingEditRequests.length}
          </h2>
          <p>Require your attention</p>
        </div>
      </div>

      <div className={styles.overviewGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h3>Seller Overview</h3>
              <p>Seller approval status</p>
            </div>
            <button onClick={() => setActiveTab("Sellers")}>View All</button>
          </div>

          <div className={styles.overviewNumbers}>
            <div>
              <span className={styles.greenDot}></span>
              <div>
                <strong>{approvedSellers.length}</strong>
                <small>Approved</small>
              </div>
            </div>

            <div>
              <span className={styles.orangeDot}></span>
              <div>
                <strong>{pendingApplications.length}</strong>
                <small>Pending</small>
              </div>
            </div>
          </div>

          <div className={styles.progressTrack}>
            <div
              className={styles.progressApproved}
              style={{
                width: `${
                  approvedSellers.length + pendingApplications.length
                    ? (approvedSellers.length /
                        (approvedSellers.length + pendingApplications.length)) *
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
              <h3>Product Overview</h3>
              <p>Product approval status</p>
            </div>
            <button onClick={() => setActiveTab("Products")}>View All</button>
          </div>

          <div className={styles.overviewNumbers}>
            <div>
              <span className={styles.greenDot}></span>
              <div>
                <strong>{approvedProducts.length}</strong>
                <small>Approved</small>
              </div>
            </div>

            <div>
              <span className={styles.orangeDot}></span>
              <div>
                <strong>{pendingProducts.length}</strong>
                <small>Pending</small>
              </div>
            </div>

            <div>
              <span className={styles.redDot}></span>
              <div>
                <strong>{rejectedProducts.length}</strong>
                <small>Rejected</small>
              </div>
            </div>
          </div>

          <div className={styles.progressTrack}>
            <div
              className={styles.progressApproved}
              style={{
                width: `${
                  products.length
                    ? (approvedProducts.length / products.length) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>Pending Seller Approvals</h3>
            <p>Review seller applications</p>
          </div>
          <button onClick={() => setActiveTab("Sellers")}>View All</button>
        </div>

        {pendingApplications.length === 0 ? (
          <div className={styles.emptyState}>
            No pending seller applications.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Applicant Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {pendingApplications.slice(0, 5).map((application) => (
                  <tr key={application._id}>
                    <td>{application.ownerName}</td>
                    <td>{application.email}</td>
                    <td>{application.mobile}</td>
                    <td>{application.category}</td>

                    <td>
                      <span className={styles.pendingBadge}>Pending</span>
                    </td>

                    <td>
                      <div className={styles.actionGroup}>
                        <button
                          className={styles.approveButton}
                          disabled={actionLoading === application._id}
                          onClick={() =>
                            handleSellerApplicationAction(
                              application._id,
                              "approve",
                            )
                          }
                        >
                          {actionLoading === application._id
                            ? "Please wait..."
                            : "Approve"}
                        </button>

                        <button
                          className={styles.rejectButton}
                          disabled={actionLoading === application._id}
                          onClick={() =>
                            handleSellerApplicationAction(
                              application._id,
                              "reject",
                            )
                          }
                        >
                          Reject
                        </button>
                      </div>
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
            <h3>Latest Products</h3>
            <p>Recently added products</p>
          </div>
          <button onClick={() => setActiveTab("Products")}>View All</button>
        </div>

        {products.length === 0 ? (
          <div className={styles.emptyState}>No products found.</div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Gender</th>
                  <th>Price</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {products.slice(0, 5).map((product) => (
                  <tr key={product._id}>
                    <td>{product.name || product.title || "Product"}</td>
                    <td>{product.category || "—"}</td>
                    <td>{product.gender || "—"}</td>
                    <td>{product.price != null ? `₹${product.price}` : "—"}</td>
                    <td>
                      <span
                        className={
                          getProductStatus(product) === "Rejected"
                            ? styles.rejectedBadge
                            : product.approvedByAdmin
                              ? styles.approvedBadge
                              : styles.pendingBadge
                        }
                      >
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

      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>Pending Product Edit Requests</h3>
            <p>Sellers waiting for product changes approval</p>
          </div>

          <button onClick={() => setActiveTab("Edit Requests")}>
            View All
          </button>
        </div>

        {pendingEditRequests.length === 0 ? (
          <div className={styles.emptyState}>
            No pending product edit requests.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Seller</th>
                  <th>Requested Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {pendingEditRequests.slice(0, 5).map((request) => (
                  <tr key={request._id}>
                    <td>{request.product?.name || "Product"}</td>
                    <td>
                      {request.seller?.name || request.seller?.email || "—"}
                    </td>
                    <td>₹{request.updatedData?.price ?? "—"}</td>

                    <td>
                      <span className={styles.pendingBadge}>Pending</span>
                    </td>

                    <td>
                      <button
                        className={styles.viewDetailsButton}
                        onClick={() => setSelectedEditRequest(request)}
                      >
                        View Changes
                      </button>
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

  const renderSellers = () => (
    <>
      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>Registered Sellers</h3>
            <p>All approved sellers on your platform</p>
          </div>

          <span className={styles.countBadge}>
            {approvedSellers.length} Approved Sellers
          </span>
        </div>

        {filteredData(approvedSellers, ["name", "email", "mobile"]).length ===
        0 ? (
          <div className={styles.emptyState}>No approved sellers found.</div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Seller Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Shop Name</th>
                  <th>Category</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredData(approvedSellers, ["name", "email", "mobile"]).map(
                  (seller) => (
                    <tr key={seller._id}>
                      <td>{seller.name || "—"}</td>

                      <td>
                        <a
                          href={`mailto:${seller.email}`}
                          className={styles.emailLink}
                        >
                          {seller.email || "—"}
                        </a>
                      </td>

                      <td>{seller.mobile || "—"}</td>

                      <td>
                        {seller.application?.shopName ||
                          seller.application?.storeName ||
                          "—"}
                      </td>

                      <td>{seller.application?.category || "—"}</td>

                      <td>{seller.application?.city || "—"}</td>

                      <td>
                        <span className={styles.approvedBadge}>Approved</span>
                      </td>

                      <td>
                        <button
                          className={styles.viewDetailsButton}
                          onClick={() => setSelectedSeller(seller)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>Pending Seller Applications</h3>
            <p>Review new seller requests</p>
          </div>

          <span className={styles.countBadge}>
            {pendingApplications.length} Pending Requests
          </span>
        </div>

        {filteredData(pendingApplications, [
          "ownerName",
          "email",
          "mobile",
          "category",
          "city",
        ]).length === 0 ? (
          <div className={styles.emptyState}>
            No pending seller applications found.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Category</th>
                  <th>Shop</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredData(pendingApplications, [
                  "ownerName",
                  "email",
                  "mobile",
                  "category",
                  "city",
                ]).map((application) => (
                  <tr key={application._id}>
                    <td>{application.ownerName}</td>
                    <td>{application.email}</td>
                    <td>{application.mobile}</td>
                    <td>{application.category}</td>
                    <td>{application.hasShop === "yes" ? "Yes" : "No"}</td>
                    <td>{application.city}</td>
                    <td>
                      <span className={styles.pendingBadge}>Pending</span>
                    </td>
                    <td>
                      <div className={styles.actionGroup}>
                        <button
                          className={styles.approveButton}
                          disabled={actionLoading === application._id}
                          onClick={() =>
                            handleSellerApplicationAction(
                              application._id,
                              "approve",
                            )
                          }
                        >
                          {actionLoading === application._id
                            ? "Please wait..."
                            : "Approve"}
                        </button>

                        <button
                          className={styles.rejectButton}
                          disabled={actionLoading === application._id}
                          onClick={() =>
                            handleSellerApplicationAction(
                              application._id,
                              "reject",
                            )
                          }
                        >
                          Reject
                        </button>
                      </div>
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

  const renderUsers = () => (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h3>Registered Users</h3>
          <p>All customer accounts</p>
        </div>

        <span className={styles.countBadge}>{users.length} Users</span>
      </div>

      {filteredData(users, ["name", "email"]).length === 0 ? (
        <div className={styles.emptyState}>No users found.</div>
      ) : (
        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>User Name</th>
                <th>Email Address</th>
                <th>Account Type</th>
              </tr>
            </thead>

            <tbody>
              {filteredData(users, ["name", "email"]).map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={styles.userBadge}>Customer</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderProducts = () => (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h3>Manage Products</h3>
          <p>Review product listings before approval</p>
        </div>

        <span className={styles.countBadge}>{products.length} Products</span>
      </div>

      {filteredData(products, ["name", "title", "category"]).length === 0 ? (
        <div className={styles.emptyState}>No products found.</div>
      ) : (
        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Gender</th>
                <th>Price</th>
                <th>Status</th>
                <th>Action</th>
                <th>View Details</th>
              </tr>
            </thead>

            <tbody>
              {filteredData(products, ["name", "title", "category"]).map(
                (product) => (
                  <tr key={product._id}>
                    <td>{product.name || product.title || "Product"}</td>
                    <td>{product.category || "—"}</td>
                    <td>{product.gender || "—"}</td>
                    <td>{product.price != null ? `₹${product.price}` : "—"}</td>

                    <td>
                      <span
                        className={
                          getProductStatus(product) === "Rejected"
                            ? styles.rejectedBadge
                            : product.approvedByAdmin
                              ? styles.approvedBadge
                              : styles.pendingBadge
                        }
                      >
                        {getProductStatus(product)}
                      </span>
                    </td>

                    <td>
                      <div className={styles.actionGroup}>
                        {getProductStatus(product) === "Rejected" ? (
                          <span className={styles.rejectedBadge}>Rejected</span>
                        ) : product.approvedByAdmin ? (
                          <span className={styles.approvedBadge}>Approved</span>
                        ) : (
                          <>
                            <button
                              className={styles.approveButton}
                              disabled={actionLoading === product._id}
                              onClick={() =>
                                handleProductAction(product._id, "approve")
                              }
                            >
                              {actionLoading === product._id
                                ? "Please wait..."
                                : "Approve"}
                            </button>

                            <button
                              className={styles.rejectButton}
                              disabled={actionLoading === product._id}
                              onClick={() =>
                                handleProductAction(product._id, "reject")
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>

                    <td>
                      <button
                        className={styles.viewDetailsButton}
                        onClick={() => setSelectedProduct(product)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderEditRequests = () => {
    const visibleRequests = pendingEditRequests.filter((request) => {
      const term = search.toLowerCase().trim();

      if (!term) return true;

      return [
        request.product?.name,
        request.seller?.name,
        request.seller?.email,
        request.updatedData?.name,
        request.updatedData?.category,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(term),
      );
    });

    return (
      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>Product Edit Requests</h3>
            <p>Review seller product modification requests</p>
          </div>

          <span className={styles.countBadge}>
            {pendingEditRequests.length} Pending Requests
          </span>
        </div>

        {visibleRequests.length === 0 ? (
          <div className={styles.emptyState}>
            No pending product edit requests found.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Seller</th>
                  <th>Current Price</th>
                  <th>Requested Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {visibleRequests.map((request) => (
                  <tr key={request._id}>
                    <td>{request.product?.name || "Product"}</td>

                    <td>
                      {request.seller?.name || request.seller?.email || "—"}
                    </td>

                    <td>₹{request.product?.price ?? "—"}</td>

                    <td>₹{request.updatedData?.price ?? "—"}</td>

                    <td>
                      <span className={styles.pendingBadge}>Pending</span>
                    </td>

                    <td>
                      <button
                        className={styles.viewDetailsButton}
                        onClick={() => setSelectedEditRequest(request)}
                      >
                        View Changes
                      </button>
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
    Sellers: "Manage Sellers",
    Users: "Manage Users",
    Products: "Manage Products",
    "Edit Requests": "Product Edit Requests",
  };

  const renderComparison = (label, oldValue, newValue) => (
    <div className={styles.comparisonRow}>
      <strong>{label}</strong>

      <div className={styles.comparisonValues}>
        <div>
          <small>Current</small>
          <span>{oldValue ?? "—"}</span>
        </div>

        <div>
          <small>Requested</small>
          <span>{newValue ?? "—"}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className={styles.adminContainer}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>F</div>

          <div>
            <h2>Flipkart</h2>
            <span>Admin Panel</span>
          </div>
        </div>

        <div className={styles.menuLabel}>MENU</div>

        <nav className={styles.nav}>
          <button className={styles.navItem} onClick={() => navigate("/")}>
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
              }}
            >
              <span className={styles.navIcon}>{item.icon}</span>

              {item.name}

              {item.name === "Sellers" && pendingApplications.length > 0 && (
                <span className={styles.menuCount}>
                  {pendingApplications.length}
                </span>
              )}

              {item.name === "Products" && pendingProducts.length > 0 && (
                <span className={styles.menuCount}>
                  {pendingProducts.length}
                </span>
              )}

              {item.name === "Edit Requests" &&
                pendingEditRequests.length > 0 && (
                  <span className={styles.menuCount}>
                    {pendingEditRequests.length}
                  </span>
                )}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.adminAvatar}>A</div>

          <div>
            <strong>Administrator</strong>
            <span>Admin Account</span>
          </div>
        </div>
      </aside>

      <main className={styles.mainContent}>
        <header className={styles.topBar}>
          <div>
            <h1>{pageTitles[activeTab]}</h1>
            <p>Welcome back! Here's what's happening with your store.</p>
          </div>

          <div className={styles.topActions}>
            {activeTab !== "Dashboard" && (
              <input
                type="search"
                placeholder={`Search ${activeTab.toLowerCase()}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            )}

            <button
              className={styles.refreshButton}
              onClick={fetchAdminData}
              disabled={loading}
            >
              ↻ <span>Refresh</span>
            </button>
          </div>
        </header>

        {error && <div className={styles.errorMessage}>{error}</div>}

        {loading ? (
          <div className={styles.loadingState}>Loading dashboard...</div>
        ) : (
          <>
            {activeTab === "Dashboard" && renderDashboard()}
            {activeTab === "Sellers" && renderSellers()}
            {activeTab === "Users" && renderUsers()}
            {activeTab === "Products" && renderProducts()}
            {activeTab === "Edit Requests" && renderEditRequests()}
          </>
        )}

        {selectedProduct && (
          <div
            className={styles.modalOverlay}
            onClick={() => setSelectedProduct(null)}
          >
            <div
              className={styles.productDetailsModal}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h2>Product Details</h2>

                <button onClick={() => setSelectedProduct(null)}>✕</button>
              </div>

              <div className={styles.productDetailsContent}>
                <h3>{selectedProduct.name || "Product"}</h3>

                <div className={styles.productImages}>
                  {(selectedProduct.images || []).map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${selectedProduct.name} ${index + 1}`}
                    />
                  ))}

                  {selectedProduct.images?.length === 0 &&
                    selectedProduct.image && (
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.name}
                      />
                    )}
                </div>

                <div className={styles.detailsGrid}>
                  <div>
                    <strong>Category</strong>
                    <span>{selectedProduct.category || "—"}</span>
                  </div>

                  <div>
                    <strong>Gender</strong>
                    <span>
                      {selectedProduct.gender
                        ? selectedProduct.gender.charAt(0).toUpperCase() +
                          selectedProduct.gender.slice(1)
                        : "—"}
                    </span>
                  </div>

                  <div>
                    <strong>Selling Price</strong>
                    <span>₹{selectedProduct.price ?? "—"}</span>
                  </div>

                  <div>
                    <strong>Manufacturing Cost</strong>
                    <span>₹{selectedProduct.mfgCost ?? "—"}</span>
                  </div>

                  <div>
                    <strong>Stock</strong>
                    <span>{selectedProduct.stock ?? "—"}</span>
                  </div>

                  <div>
                    <strong>Status</strong>
                    <span>{getProductStatus(selectedProduct)}</span>
                  </div>
                </div>

                <div className={styles.descriptionSection}>
                  <strong>Description</strong>
                  <p>
                    {selectedProduct.description || "No description provided."}
                  </p>
                </div>

                <div className={styles.sellerDetailsSection}>
                  <h3>Seller Details</h3>

                  <div className={styles.detailsGrid}>
                    <div>
                      <strong>Seller Name</strong>
                      <span>{selectedProduct.sellerId?.name || "—"}</span>
                    </div>

                    <div>
                      <strong>Email</strong>
                      <span>{selectedProduct.sellerId?.email || "—"}</span>
                    </div>

                    <div>
                      <strong>Mobile</strong>
                      <span>{selectedProduct.sellerId?.mobile || "—"}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.modalActions}>
                {!selectedProduct.approvedByAdmin &&
                  getProductStatus(selectedProduct) !== "Rejected" && (
                    <>
                      <button
                        className={styles.approveButton}
                        disabled={actionLoading === selectedProduct._id}
                        onClick={() =>
                          handleProductAction(selectedProduct._id, "approve")
                        }
                      >
                        Approve Product
                      </button>

                      <button
                        className={styles.rejectButton}
                        disabled={actionLoading === selectedProduct._id}
                        onClick={() =>
                          handleProductAction(selectedProduct._id, "reject")
                        }
                      >
                        Reject Product
                      </button>
                    </>
                  )}
              </div>
            </div>
          </div>
        )}

        {selectedSeller && (
          <div
            className={styles.modalOverlay}
            onClick={() => setSelectedSeller(null)}
          >
            <div
              className={styles.editRequestModal}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <div>
                  <h2>Seller Application Details</h2>
                  <p>Complete seller registration information</p>
                </div>

                <button onClick={() => setSelectedSeller(null)}>✕</button>
              </div>

              <div className={styles.productDetailsContent}>
                <h3>Seller Information</h3>

                <div className={styles.detailsGrid}>
                  <div>
                    <strong>Seller Name</strong>
                    <span>{selectedSeller.name || "—"}</span>
                  </div>

                  <div>
                    <strong>Email</strong>
                    <span>{selectedSeller.email || "—"}</span>
                  </div>

                  <div>
                    <strong>Mobile</strong>
                    <span>{selectedSeller.mobile || "—"}</span>
                  </div>

                  <div>
                    <strong>Account Status</strong>
                    <span className={styles.approvedBadge}>Approved</span>
                  </div>
                </div>

                <div className={styles.divider}></div>

                <h3>Submitted Application Form</h3>

                <div className={styles.detailsGrid}>
                  {selectedSeller.application &&
                    Object.entries(selectedSeller.application)
                      .filter(
                        ([key, value]) =>
                          ![
                            "_id",
                            "__v",
                            "user",
                            "createdAt",
                            "updatedAt",
                          ].includes(key) &&
                          value !== null &&
                          value !== undefined,
                      )
                      .map(([key, value]) => (
                        <div key={key}>
                          <strong>
                            {key
                              .replace(/([A-Z])/g, " $1")
                              .replace(/^./, (str) => str.toUpperCase())}
                          </strong>

                          <span>
                            {typeof value === "object"
                              ? Array.isArray(value)
                                ? value.join(", ")
                                : JSON.stringify(value)
                              : String(value)}
                          </span>
                        </div>
                      ))}
                </div>
              </div>

              <div className={styles.modalActions}>
                <button
                  className={styles.viewDetailsButton}
                  onClick={() => setSelectedSeller(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedEditRequest && (
          <div
            className={styles.modalOverlay}
            onClick={() => !actionLoading && setSelectedEditRequest(null)}
          >
            <div
              className={styles.editRequestModal}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <div>
                  <h2>Review Product Changes</h2>
                  <p>Compare current product details with seller's request</p>
                </div>

                <button onClick={() => setSelectedEditRequest(null)}>✕</button>
              </div>

              <div className={styles.requestSellerInfo}>
                <strong>Seller:</strong>

                {selectedEditRequest.seller?.name || "—"}

                <span>{selectedEditRequest.seller?.email || ""}</span>
              </div>

              <div className={styles.comparisonList}>
                {renderComparison(
                  "Product Name",
                  selectedEditRequest.product?.name,
                  selectedEditRequest.updatedData?.name,
                )}

                {renderComparison(
                  "Category",
                  selectedEditRequest.product?.category,
                  selectedEditRequest.updatedData?.category,
                )}

                {renderComparison(
                  "Gender",
                  selectedEditRequest.product?.gender,
                  selectedEditRequest.updatedData?.gender,
                )}

                {renderComparison(
                  "Selling Price",
                  selectedEditRequest.product?.price != null
                    ? `₹${selectedEditRequest.product.price}`
                    : "—",
                  selectedEditRequest.updatedData?.price != null
                    ? `₹${selectedEditRequest.updatedData.price}`
                    : "—",
                )}

                {renderComparison(
                  "Manufacturing Cost",
                  selectedEditRequest.product?.mfgCost != null
                    ? `₹${selectedEditRequest.product.mfgCost}`
                    : "—",
                  selectedEditRequest.updatedData?.mfgCost != null
                    ? `₹${selectedEditRequest.updatedData.mfgCost}`
                    : "—",
                )}

                {renderComparison(
                  "Description",
                  selectedEditRequest.product?.description,
                  selectedEditRequest.updatedData?.description,
                )}
              </div>

              <div className={styles.requestImagesGrid}>
                <div>
                  <h4>Current Images</h4>

                  <div className={styles.requestImages}>
                    {(selectedEditRequest.product?.images || []).map(
                      (image, index) => (
                        <img
                          key={index}
                          src={image}
                          alt={`Current ${index + 1}`}
                        />
                      ),
                    )}
                  </div>
                </div>

                <div>
                  <h4>Requested Images</h4>

                  <div className={styles.requestImages}>
                    {(selectedEditRequest.updatedData?.images || []).map(
                      (image, index) => (
                        <img
                          key={index}
                          src={image}
                          alt={`Requested ${index + 1}`}
                        />
                      ),
                    )}
                  </div>
                </div>
              </div>

              <div className={styles.modalActions}>
                <button
                  className={styles.rejectButton}
                  disabled={actionLoading === selectedEditRequest._id}
                  onClick={() =>
                    handleEditRequestAction(selectedEditRequest._id, "reject")
                  }
                >
                  {actionLoading === selectedEditRequest._id
                    ? "Please wait..."
                    : "Reject Request"}
                </button>

                <button
                  className={styles.approveButton}
                  disabled={actionLoading === selectedEditRequest._id}
                  onClick={() =>
                    handleEditRequestAction(selectedEditRequest._id, "approve")
                  }
                >
                  {actionLoading === selectedEditRequest._id
                    ? "Please wait..."
                    : "Approve Changes"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;
