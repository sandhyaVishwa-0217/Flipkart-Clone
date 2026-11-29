import styles from "./Footer.module.css";
import { Link } from "react-router-dom";
import {FaFacebookF,FaInstagram,FaYoutube,} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>

        <div className={styles.column}>
          <h4>ABOUT</h4>
          <Link to="/">Home</Link>
          <Link to="/products">All Products</Link>
          <Link to="/sellers">Our Sellers</Link>
        </div>

        <div className={styles.column}>
          <h4>HELP</h4>
          <Link to="/profile">My Account</Link>
          <Link to="/my-orders">My Orders</Link>
          <Link to="/cart">Shopping Cart</Link>
        </div>

        <div className={styles.column}>
          <h4>POLICY</h4>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
          <Link to="/cancellation-policy">Cancellation & Returns</Link>
        </div>

        <div className={styles.column}>
          <h4>SELL WITH US</h4>
          <Link to="/become-seller">Become a Seller</Link>
          <Link to="/seller/dashboard">Seller Dashboard</Link>
        </div>

        <div className={`${styles.column} ${styles.borderLeft}`}>
          <h4>CONTACT</h4>
          <p>
            For any help or support regarding your orders,
            products or account, please contact our support team.
          </p>

          <div className={styles.social}>
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">
              <FaFacebookF />
            </a>
            <a href="https://x.com/" target="_blank" rel="noreferrer">
              <FaXTwitter />
            </a>
            <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">
              <FaYoutube />
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
              <FaInstagram />
            </a>
          </div>
        </div>

      </div>

      <div className={styles.bottom}>
        <span>© {new Date().getFullYear()} Your Store. All rights reserved.</span>
        <span>Made for a better shopping experience</span>
      </div>
    </footer>
  );
};

export default Footer;
