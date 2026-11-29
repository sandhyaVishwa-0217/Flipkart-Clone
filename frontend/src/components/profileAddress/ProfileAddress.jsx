import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaPlus, FaCheckCircle, FaCrosshairs } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import styles from "./ProfileAddress.module.css";

const initialForm = {
  pincode: "",
  locality: "",
  address: "",
  city: "",
  state: "",
  landmark: "",
  addressType: "Home",
};

const ProfileAddress = ({ openAddressForm, returnTo }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(
    localStorage.getItem("selectedDeliveryAddressId") || "",
  );

  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/user/get-addresses");
      const savedAddresses = response.data.addresses || [];

      setAddresses(savedAddresses);

      const savedSelection = localStorage.getItem("selectedDeliveryAddressId");

      const selectionExists = savedAddresses.some(
        (address) => address._id === savedSelection,
      );

      if (selectionExists) {
        setSelectedAddressId(savedSelection);
      } else {
        const defaultAddress =
          savedAddresses.find((address) => address.isDefault) ||
          savedAddresses[0];

        if (defaultAddress) {
          setSelectedAddressId(defaultAddress._id);

          localStorage.setItem("selectedDeliveryAddressId", defaultAddress._id);
        } else {
          setSelectedAddressId("");

          localStorage.removeItem("selectedDeliveryAddressId");
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load addresses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  useEffect(() => {
    if (openAddressForm) {
      setShowForm(true);
    }
  }, [openAddressForm]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const resetForm = () => {
    setForm(initialForm);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!user?.name || !user?.mobile) {
        setError("Please update your name and mobile number in your profile.");
        return;
      }

      const payload = {
        name: user.name,
        mobile: user.mobile,
        pincode: form.pincode.trim(),
        locality: form.locality.trim(),
        building: form.address.trim(),
        landmark: form.landmark.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        addressType: form.addressType,
        isDefault: addresses.length === 0,
      };
      console.log("User mobile:", user?.mobile);

      const response = await api.post("/user/create-address", payload);

      if (response.data.success) {
        const newAddress = response.data.address;

        setAddresses((prev) => [newAddress, ...prev]);

        setSelectedAddressId(newAddress._id);

        localStorage.setItem("selectedDeliveryAddressId", newAddress._id);

        resetForm();
        setShowForm(false);
        setSuccess("Address saved successfully!");

        if (returnTo) {
          navigate(returnTo);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save address.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
    setError("");
  };

  const handleSelectAddress = (addressId) => {
    setSelectedAddressId(addressId);

    localStorage.setItem("selectedDeliveryAddressId", addressId);

    setSuccess("Delivery address selected successfully!");
    setError("");
  };

  return (
    <div className={styles.addressPage}>
      <h2 className={styles.pageTitle}>Manage Addresses</h2>

      {error && <p className={styles.errorMessage}>{error}</p>}

      {success && <p className={styles.successMessage}>{success}</p>}

      <div className={styles.addAddressBox}>
        {!showForm ? (
          <button
            className={styles.addAddressButton}
            onClick={() => {
              setShowForm(true);
              setSuccess("");
              setError("");
            }}
          >
            <FaPlus />
            <span>ADD A NEW ADDRESS</span>
          </button>
        ) : (
          <form className={styles.addressForm} onSubmit={handleSave}>
            <h3 className={styles.formTitle}>ADD A NEW ADDRESS</h3>

            

            <div className={styles.formGrid}>
              <input
                type="text"
                name="pincode"
                placeholder="Pincode"
                value={form.pincode}
                onChange={handleChange}
                pattern="[0-9]{6}"
                maxLength={6}
                required
              />

              <input
                type="text"
                name="locality"
                placeholder="Locality"
                value={form.locality}
                onChange={handleChange}
                required
              />

              <textarea
                className={styles.fullWidth}
                name="address"
                placeholder="Address (Area and Street)"
                value={form.address}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="city"
                placeholder="City / District / Town"
                value={form.city}
                onChange={handleChange}
                required
              />

              <select
                name="state"
                value={form.state}
                onChange={handleChange}
                required
              >
                <option value="">--Select State--</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Bihar">Bihar</option>
                <option value="Delhi">Delhi</option>
                <option value="Goa">Goa</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Kerala">Kerala</option>
                <option value="Madhya Pradesh">Madhya Pradesh</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Punjab">Punjab</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Telangana">Telangana</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
                <option value="West Bengal">West Bengal</option>
              </select>

              <input
                type="text"
                name="landmark"
                placeholder="Landmark (Optional)"
                value={form.landmark}
                onChange={handleChange}
              />
            </div>

            <div className={styles.addressType}>
              <p>Address Type</p>

              {["Home", "Work", "Others"].map((type) => (
                <label key={type}>
                  <input
                    type="radio"
                    name="addressType"
                    value={type}
                    checked={form.addressType === type}
                    onChange={handleChange}
                  />
                  {type}
                </label>
              ))}
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.saveButton}
                disabled={saving}
              >
                {saving ? "SAVING..." : "SAVE"}
              </button>

              <button
                type="button"
                className={styles.cancelButton}
                onClick={handleCancel}
                disabled={saving}
              >
                CANCEL
              </button>
            </div>
          </form>
        )}
      </div>

      <div className={styles.addressList}>
        <h3 className={styles.listTitle}>
          SAVED ADDRESSES ({addresses.length})
        </h3>

        {loading ? (
          <p className={styles.emptyAddress}>Loading addresses...</p>
        ) : addresses.length === 0 ? (
          <div className={styles.emptyAddress}>
            No saved addresses yet. Click "ADD A NEW ADDRESS" to add one.
          </div>
        ) : (
          addresses.map((address) => {
            const isSelected = selectedAddressId === address._id;

            return (
              <div
                className={`${styles.addressCard} ${
                  isSelected ? styles.selectedCard : ""
                }`}
                key={address._id}
              >
                <div className={styles.cardTop}>
                  <span className={styles.addressBadge}>
                    {address.addressType?.toUpperCase()}
                  </span>

                  {isSelected && (
                    <span className={styles.selectedBadge}>
                      <FaCheckCircle />
                      SELECTED FOR DELIVERY
                    </span>
                  )}
                </div>

                <div className={styles.userDetails}>
                  <strong>{address.name}</strong>
                  <strong>{address.mobile}</strong>
                </div>

                <p className={styles.addressText}>
                  {address.building}, {address.locality}, {address.city},{" "}
                  {address.state} - <strong>{address.pincode}</strong>
                </p>

                {address.landmark && (
                  <p className={styles.extraDetails}>
                    Landmark: {address.landmark}
                  </p>
                )}

                <button
                  type="button"
                  className={
                    isSelected ? styles.selectedButton : styles.selectButton
                  }
                  onClick={() => handleSelectAddress(address._id)}
                  disabled={isSelected}
                >
                  {isSelected ? "SELECTED" : "DELIVER TO THIS ADDRESS"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ProfileAddress;
