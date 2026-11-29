import {FaUser,FaBox,FaWallet,FaPowerOff,FaChevronRight,} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import styles from "./ProfileSidebar.module.css";

const ProfileSidebar = ({ activeTab, setActiveTab }) => {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  const handleLogout = async () => {
    try {
      const res = await api.get("/auth/logout");

      if (res.data.success) {
        setUser(null);
        navigate("/login", { replace: true });
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className={styles.sidebar}>
      <div className={styles.profileCard}>
        <img
          className={styles.profileImage}
          src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
          alt="profile"
        />

        <div>
          <p className={styles.greeting}>Hello,</p>
          <h4 className={styles.userName}>{user?.name || "User"}</h4>
        </div>
      </div>

      {/* <div
        className={styles.menuSection}
        onClick={() => navigate("/my-orders")}
      >
        <div className={styles.menuHeader}>
          <FaBox />
          <span>MY ORDERS</span>
          <FaChevronRight />
        </div>
      </div> */}

      <div className={styles.menuSection}>
        <div className={styles.menuHeader}>
          <FaUser />
          <span>ACCOUNT SETTINGS</span>
        </div>

        <ul className={styles.menuList}>
          <li
            className={activeTab === "profile" ? styles.active : ""}
            onClick={() => setActiveTab("profile")}
          >
            Profile Information
          </li>

          <li
            className={activeTab === "addresses" ? styles.active : ""}
            onClick={() => setActiveTab("addresses")}
          >
            Manage Addresses
          </li>
        </ul>
      </div>

      

      <div className={styles.logout} onClick={handleLogout}>
        <FaPowerOff />
        <span>Logout</span>
      </div>
    </div>
  );
};

export default ProfileSidebar;
