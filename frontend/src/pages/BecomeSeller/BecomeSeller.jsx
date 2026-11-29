
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./BecomeSeller.module.css";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const initialFormData = {
  category: "",
  hasShop: "",
  shopName: "",
  shopAddress: "",
  teamSize: "",
  pickupAddress: "",
  city: "",
  state: "",
  pincode: "",
};

const BecomeSeller = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [application, setApplication] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState("");

  useEffect(() => {
    const fetchMyApplication = async () => {
      try {
        const response = await api.get(
          "/seller-application/my-application"
        );

        if (response.data.success) {
          setApplication(response.data.application || null);
        }
      } catch (error) {
        setStatusError(
          error.response?.data?.message ||
            "Unable to check your application status."
        );
      } finally {
        setStatusLoading(false);
      }
    };

    fetchMyApplication();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "hasShop" && value === "no"
        ? { shopName: "", shopAddress: "" }
        : {}),
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
      ...(name === "hasShop"
        ? { shopName: "", shopAddress: "" }
        : {}),
    }));

    setMessage("");
  };

  const validateForm = () => {
    const newErrors = {};

    const requiredFields = [
      "category",
      "hasShop",
      "teamSize",
      "pickupAddress",
      "city",
      "state",
      "pincode",
    ];

    requiredFields.forEach((field) => {
      if (!formData[field].trim()) {
        newErrors[field] = "This field is required.";
      }
    });

    if (formData.hasShop === "yes") {
      if (!formData.shopName.trim()) {
        newErrors.shopName = "Shop name is required.";
      }

      if (!formData.shopAddress.trim()) {
        newErrors.shopAddress = "Shop address is required.";
      }
    }

    if (!user?.name || !user?.email || !user?.mobile) {
      newErrors.user = "Your account details are incomplete.";
    }

    if (formData.pincode && !/^[0-9]{6}$/.test(formData.pincode)) {
      newErrors.pincode = "Enter a valid 6-digit pincode.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      const applicationData = {
        ...formData,
        ownerName: user.name,
        email: user.email,
        mobile: user.mobile,
      };

      const response = await api.post(
        "/seller-application/apply",
        applicationData
      );

      if (response.data.success) {
        setApplication(
          response.data.application || {
            status: "pending",
          }
        );

        setFormData(initialFormData);
        setErrors({});
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (name, label, placeholder, type = "text") => (
    <div className={styles.field}>
      <label htmlFor={name}>
        {label} <span>*</span>
      </label>

      <input
        id={name}
        type={type}
        name={name}
        placeholder={placeholder}
        value={formData[name]}
        onChange={handleChange}
        className={errors[name] ? styles.inputError : ""}
      />

      {errors[name] && (
        <small className={styles.error}>{errors[name]}</small>
      )}
    </div>
  );

  const renderSelect = (name, label, placeholder, options) => (
    <div className={styles.field}>
      <label htmlFor={name}>
        {label} <span>*</span>
      </label>

      <select
        id={name}
        name={name}
        value={formData[name]}
        onChange={handleChange}
        className={errors[name] ? styles.inputError : ""}
      >
        <option value="">{placeholder}</option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {errors[name] && (
        <small className={styles.error}>{errors[name]}</small>
      )}
    </div>
  );

  const renderTextarea = (name, label, placeholder) => (
    <div className={styles.field}>
      <label htmlFor={name}>
        {label} <span>*</span>
      </label>

      <textarea
        id={name}
        name={name}
        placeholder={placeholder}
        value={formData[name]}
        onChange={handleChange}
        className={errors[name] ? styles.inputError : ""}
        rows="3"
      />

      {errors[name] && (
        <small className={styles.error}>{errors[name]}</small>
      )}
    </div>
  );

  if (statusLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <p>Checking your application status...</p>
        </div>
      </div>
    );
  }

  if (statusError) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.errorMessage}>
            {statusError}
          </div>

          <button
            type="button"
            className={styles.submitButton}
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

 if (application?.status === "pending") {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.successMessage}>
          <h2>Application Submitted Successfully!</h2>

          <p>
            Your seller application has been successfully sent to our
            admin team for review.
          </p>

          <p>
            Once your application is approved, you can start selling
            your products on our platform.
          </p>

          <strong>Application Status: Pending Approval</strong>

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.submitButton}
              onClick={() => navigate("/")}
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

  if (application?.status === "approved") {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.header}>
            <h1>Seller Application Status</h1>
          </div>

          <div className={styles.successMessage}>
            <h2>Congratulations! Your Application is Approved</h2>

            <p>
              Your seller application has been reviewed and approved.
              You can now access your Seller Dashboard and start
              selling your products.
            </p>

            <strong>Application Status: Approved</strong>

            <div className={styles.footer}>
              <button
                type="button"
                className={styles.submitButton}
                onClick={() => navigate("/seller-dashboard")}
              >
                Go to Seller Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>Become a Seller</h1>
          <p>
            Share a few details about yourself and what you want to sell.
          </p>
        </div>

        {application?.status === "rejected" && (
          <div className={styles.errorMessage}>
            <h3>Application Not Approved</h3>

            <p>
              Unfortunately, your previous application was not approved.
              You can update your details and submit a new application.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <section className={styles.section}>
            <h2>Personal Details</h2>

            <div className={styles.grid}>
              <div className={styles.field}>
                <label>Full Name</label>
                <input type="text" value={user?.name || ""} readOnly />
              </div>

              <div className={styles.field}>
                <label>Email Address</label>
                <input type="email" value={user?.email || ""} readOnly />
              </div>

              <div className={styles.field}>
                <label>Mobile Number</label>
                <input type="tel" value={user?.mobile || ""} readOnly />
              </div>

              {renderSelect(
                "category",
                "What do you want to sell?",
                "Select product category",
                [
                  { value: "Fashion", label: "Fashion" },
                  { value: "Electronics", label: "Electronics" },
                  { value: "Home & Furniture", label: "Home & Furniture" },
                  { value: "Beauty", label: "Beauty" },
                  { value: "Books", label: "Books" },
                  { value: "Grocery", label: "Grocery" },
                  { value: "Other", label: "Other" },
                ]
              )}
            </div>
          </section>

          <section className={styles.section}>
            <h2>Shop Details</h2>
            <p>You can sell with or without a physical shop.</p>

            {renderSelect(
              "hasShop",
              "Do you have a shop?",
              "Select an option",
              [
                { value: "yes", label: "Yes, I have a shop" },
                { value: "no", label: "No, I sell from home" },
              ]
            )}

            {formData.hasShop === "yes" && (
              <div className={styles.grid}>
                {renderInput(
                  "shopName",
                  "Shop Name",
                  "Enter your shop name"
                )}

                {renderTextarea(
                  "shopAddress",
                  "Shop Address",
                  "Enter your complete shop address"
                )}
              </div>
            )}

            {renderSelect(
              "teamSize",
              "How many people work with you?",
              "Select team size",
              [
                { value: "Just me", label: "Just me" },
                { value: "2-5", label: "2–5 people" },
                { value: "6-10", label: "6–10 people" },
                { value: "10+", label: "More than 10 people" },
              ]
            )}
          </section>

          <section className={styles.section}>
            <h2>Pickup Address</h2>
            <p>
              Where should our delivery partner collect your products?
            </p>

            {renderTextarea(
              "pickupAddress",
              "Pickup Address",
              "House number, street, area, landmark..."
            )}

            <div className={styles.grid}>
              {renderInput("city", "City", "Enter your city")}
              {renderInput("state", "State", "Enter your state")}
              {renderInput("pincode", "Pincode", "Enter 6-digit pincode")
              }
            </div>
          </section>

          {errors.user && (
            <div className={styles.errorMessage}>
              {errors.user}
            </div>
          )}

          {message && (
            <div className={styles.errorMessage}>
              {message}
            </div>
          )}

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => navigate("/")}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BecomeSeller;
