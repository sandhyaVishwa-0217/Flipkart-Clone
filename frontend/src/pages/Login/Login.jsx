import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Login2.module.css";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const res = await api.post("/auth/login", formData);
      setUser(res.data.user);
      navigate("/");
    } catch (error) {
      console.log(error)
      setError(
        error.response?.data?.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginCard}>
        <div className={styles.left}>
          <div>
            <h1>Login</h1>

            <p>
              Get access to your Orders,
              <br />
              Wishlist and Recommendations
            </p>
          </div>

          <img
            src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/login_img_c4a81e.png"
            alt="login"
          />
        </div>

        <div className={styles.right}>
          <form onSubmit={handleLogin}>
            <div className={styles.formContent}>
              <h2>Welcome Back!</h2>

              <input
                type="email"
                name="email"
                placeholder="Enter Email Address"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <input
                type="password"
                name="password"
                placeholder="Enter Password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              {error && <p className={styles.error}>{error}</p>}

              <p className={styles.terms}>
                By continuing, you agree to Flipkart's
                <span> Terms of Use </span>
                and
                <span> Privacy Policy.</span>
              </p>

              <button type="submit" disabled={loading}>
                {loading ? "PLEASE WAIT..." : "LOGIN"}
              </button>
            </div>

            <Link to="/register" className={styles.registerLink}>
              New to Flipkart? Create an account
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
