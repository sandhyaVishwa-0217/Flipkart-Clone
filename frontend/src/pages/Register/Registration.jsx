import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Register.module.css";
import api from "../../api/axios";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    mobile: "",
    gender: "",
    inviteCode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const res = await api.post("/auth/register", {
        ...formData,
        role: "user",
      });

      setSuccess(res.data.message || "Registration successful.");

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.registerPage}>
      <div className={styles.registerCard}>
        <div className={styles.left}>
          <div>
            <h1>
              Looks like you're
              <br />
              new here!
            </h1>

            <p>
              Sign up with your details
              <br />
              to get started
            </p>
          </div>

          <img
            src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/login_img_c4a81e.png"
            alt="register"
          />
        </div>

        <div className={styles.right}>
          <form onSubmit={handleRegister}>
            <h2>Create Account</h2>

            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Create password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <input
              type="tel"
              name="mobile"
              placeholder="Enter mobile number"
              value={formData.mobile}
              onChange={handleChange}
              maxLength={10}
              required
            />

            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>

            {error && <p className={styles.error}>{error}</p>}

            {success && <p className={styles.success}>{success}</p>}

            <p className={styles.terms}>
              By continuing, you agree to Flipkart's
              <span> Terms of Use </span>
              and
              <span> Privacy Policy.</span>
            </p>

            <button
              type="submit"
              className={styles.continueBtn}
              disabled={loading}
            >
              {loading ? "PLEASE WAIT..." : "CREATE ACCOUNT"}
            </button>

            <Link to="/login" className={styles.loginBtn}>
              Existing User? Log in
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
