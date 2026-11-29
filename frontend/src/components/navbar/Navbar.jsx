import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaUserCircle,
  FaShoppingCart,
  FaChevronDown,
  FaMapMarkerAlt,
  FaChevronRight,
  FaUser,
  FaBox,
  FaSignOutAlt,
  FaHome,
  FaTachometerAlt,
  FaStore,
} from "react-icons/fa";
import { FiMenu, FiX } from "react-icons/fi";
import { IoSearch } from "react-icons/io5";
import styles from "./Navbar.module.css";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useAuth();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [savedAddress, setSavedAddress] = useState(null);
  const [searchText, setSearchText] = useState("");

  const accountRef = useRef(null);

  const isAdmin = user?.role === "admin";
  const isSeller = user?.role === "seller";
  const isCustomer = user?.role === "user";

  useEffect(() => {
    const fetchSelectedAddress = async () => {
      if (!user) {
        setSavedAddress(null);
        return;
      }

      try {
        const response = await api.get("/user/get-addresses");

        if (response.data.success) {
          const addresses = response.data.addresses || [];
          const selected = addresses.find(
            (address) => address.isDefault === true,
          );
          setSavedAddress(selected || null);
        }
      } catch (error) {
        console.log("Address fetch error:", error);
        setSavedAddress(null);
      }
    };

    fetchSelectedAddress();
  }, [user, location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchText.trim();

    if (!query) {
      navigate("/products");
      return;
    }

    navigate(`/products?search=${encodeURIComponent(query)}`);
  };

  const handleLogout = async () => {
    try {
      await api.get("/auth/logout");
      setUser(null);
      setSavedAddress(null);
      setDropdownOpen(false);
      setMobileMenuOpen(false);
      navigate("/login");
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  const handleNavigation = (path) => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate(path);
  };

  const handleAddressClick = () => {
    setMobileMenuOpen(false);

    if (!user) {
      navigate("/login");
      return;
    }

    navigate("/profile", {
      state: {
        activeTab: "addresses",
      },
    });
  };

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setDropdownOpen((prev) => !prev);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => !prev);
  };

  const handleBecomeSeller = () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);

    if (!user) {
      navigate("/login");
      return;
    }

    if (isCustomer) {
      navigate("/become-seller");
    }
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("click", handleOutside);
    document.addEventListener("touchstart", handleOutside);

    return () => {
      document.removeEventListener("click", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, []);

  return (
    <div className={styles.navbar}>
      <div className={styles.top}>
        <div className={styles.logo} onClick={() => navigate("/")}>
          <img
            src="https://rukminim1.flixcart.com/fk-p-flap/52/44/image/d2ecfddf891a3922.png?q=90"
            alt="Flipkart"
          />

          <img
            src="https://rukminim1.flixcart.com/fk-p-flap/92/36/image/31f7e3af490c225f.png?q=90"
            alt="Flipkart"
          />
        </div>

        {savedAddress ? (
          <button
            type="button"
            className={styles.locationButton}
            onClick={handleAddressClick}
          >
            <FaHome className={styles.homeIcon} />

            <strong>{savedAddress.addressType?.toUpperCase() || "HOME"}</strong>

            <span className={styles.savedLocationText}>
              {[
                savedAddress.locality || savedAddress.building,
                savedAddress.city,
                savedAddress.state,
              ]
                .filter(Boolean)
                .join(", ")}
            </span>

            <FaChevronRight className={styles.locationarrow} />
          </button>
        ) : (
          <button
            type="button"
            className={styles.location}
            onClick={handleAddressClick}
          >
            <FaMapMarkerAlt />
            <b>Location not set</b>
            <span>Select delivery location</span>
            <FaChevronRight className={styles.locationarrow} />
          </button>
        )}

        <button
          type="button"
          className={styles.mobileMenuButton}
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          <FiMenu />
        </button>
      </div>

      <div className={styles.bottom}>
        <form className={styles.search} onSubmit={handleSearch}>
          <button type="submit" className={styles.searchButton}>
            <IoSearch />
          </button>

          <input
            type="text"
            placeholder="Search for Products, Brands and More"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </form>

        <div className={styles.menu}>
          {user ? (
            <div className={styles.account} ref={accountRef}>
              <button
                className={styles.accountButton}
                onClick={toggleDropdown}
                aria-haspopup="true"
                aria-expanded={dropdownOpen}
              >
                <FaUserCircle className={styles.icons} />

                <span>{user.name?.trim().split(/\s+/)[0] || "Account"}</span>

                <FaChevronDown
                  className={`${styles.arrows} ${
                    dropdownOpen ? styles.rotate : ""
                  }`}
                />
              </button>

              <div
                className={`${styles.dropdown} ${
                  dropdownOpen ? styles.dropdownOpen : ""
                }`}
              >
                <div className={styles.dropdownHeader}>
                  <FaUserCircle />

                  <div>
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                </div>

                {(isCustomer || isSeller) && (
                  <>
                    <button onClick={() => handleNavigation("/profile")}>
                      <FaUser />
                      My Profile
                    </button>

                    <button onClick={() => handleNavigation("/my-orders")}>
                      <FaBox />
                      My Orders
                    </button>
                  </>
                )}

                <button className={styles.logout} onClick={handleLogout}>
                  <FaSignOutAlt />
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <button
              className={styles.loginButton}
              onClick={() => navigate("/login")}
            >
              <FaUserCircle />
              Login
            </button>
          )}

          {(isCustomer || isSeller) && (
            <button className={styles.cart} onClick={() => navigate("/cart")}>
              <FaShoppingCart />
              <span>Cart</span>
            </button>
          )}

          {isAdmin && (
            <button
              className={styles.more}
              onClick={() => navigate("/admin/dashboard")}
            >
              <FaTachometerAlt />
              Dashboard
            </button>
          )}

          {isSeller && (
            <button
              className={styles.more}
              onClick={() => navigate("/seller/dashboard")}
            >
              <FaTachometerAlt />
              Dashboard
            </button>
          )}

          {(!user || isCustomer) && (
            <button
              className={`${styles.more} ${styles.becomeSeller}`}
              onClick={handleBecomeSeller}
            >
              <FaStore />
              Become Seller
            </button>
          )}
        </div>
      </div>

      {mobileMenuOpen && (
        <>
          <div
            className={styles.mobileBackdrop}
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className={styles.mobileDrawer}>
            <div className={styles.mobileDrawerHeader}>
              <div className={styles.drawerUserInfo}>
                <FaUserCircle className={styles.drawerAvatar} />

                <div>
                  <strong>{user ? user.name : "Guest User"}</strong>
                  <span>{user ? user.email : "Please login"}</span>
                </div>
              </div>

              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <FiX />
              </button>
            </div>

            <div className={styles.drawerBody}>
              {user ? (
                <>
                  {(isCustomer || isSeller) && (
                    <>
                      <button
                        type="button"
                        className={styles.drawerItem}
                        onClick={() => handleNavigation("/profile")}
                      >
                        <FaUser />
                        My Profile
                      </button>

                      <button
                        type="button"
                        className={styles.drawerItem}
                        onClick={() => handleNavigation("/my-orders")}
                      >
                        <FaBox />
                        My Orders
                      </button>

                      <button
                        type="button"
                        className={styles.drawerItem}
                        onClick={() => handleNavigation("/cart")}
                      >
                        <FaShoppingCart />
                        Cart
                      </button>
                    </>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      className={styles.drawerItem}
                      onClick={() => handleNavigation("/admin/dashboard")}
                    >
                      <FaTachometerAlt />
                      Dashboard
                    </button>
                  )}

                  {isSeller && (
                    <button
                      type="button"
                      className={styles.drawerItem}
                      onClick={() => handleNavigation("/seller/dashboard")}
                    >
                      <FaTachometerAlt />
                      Dashboard
                    </button>
                  )}

                  {isCustomer && (
                    <button
                      type="button"
                      className={styles.drawerItem}
                      onClick={() => handleNavigation("/become-seller")}
                    >
                      <FaStore />
                      Become Seller
                    </button>
                  )}

                  <button
                    type="button"
                    className={`${styles.drawerItem} ${styles.drawerLogout}`}
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className={styles.drawerItem}
                    onClick={() => handleNavigation("/login")}
                  >
                    <FaUserCircle />
                    Login
                  </button>

                  <button
                    type="button"
                    className={styles.drawerItem}
                    onClick={() => handleNavigation("/become-seller")}
                  >
                    <FaStore />
                    Become Seller
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Navbar;