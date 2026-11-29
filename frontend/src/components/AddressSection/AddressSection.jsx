import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import api from "../../api/axios";
import styles from "./AddressSection.module.css";

const AddressSection = ({ onAddressChange }) => {
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showAddressOptions, setShowAddressOptions] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchAddresses = async () => {
    try {
      const response = await api.get("/user/get-addresses");

      if (response.data.success) {
        const savedAddresses = response.data.addresses || [];

        setAddresses(savedAddresses);

        const defaultAddress =
          savedAddresses.find((address) => address.isDefault) || null;

        setSelectedAddress(defaultAddress);
        onAddressChange(defaultAddress);
      }
    } catch (error) {
      console.error("Fetch addresses error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleSelectAddress = async (address) => {
    try {
      const response = await api.put("/user/select-address", {
        addressId: address._id,
      });

      if (response.data.success) {
        const savedAddresses = response.data.addresses || [];

        setAddresses(savedAddresses);

        const savedId = localStorage.getItem("selectedDeliveryAddressId");

        const selected =
          savedAddresses.find((address) => address._id === savedId) ||
          savedAddresses.find((address) => address.isDefault) ||
          savedAddresses[0] ||
          null;

        setSelectedAddress(selected);
        onAddressChange(selected);
      }
    } catch (error) {
      alert(error.response?.data?.message || "Unable to select address");
    }
  };

  const handleAddAddress = () => {
    navigate("/profile", {
      state: {
        activeTab: "addresses",
        openAddressForm: true,
        returnTo: "/checkout",
      },
    });
  };

  if (loading) {
    return <p>Loading address...</p>;
  }

  return (
    <div className={styles.addressBox}>
      <div className={styles.addressHeader}>
        <h3>Delivery Address</h3>

        {!selectedAddress ? (
          <button type="button" onClick={handleAddAddress}>
            + ADD ADDRESS
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddressOptions((prev) => !prev)}
          >
            {showAddressOptions ? "CANCEL" : "CHANGE ADDRESS"}
          </button>
        )}
      </div>

      {!selectedAddress ? (
        <p className={styles.emptyAddress}>
          No delivery address found. Please add an address.
        </p>
      ) : (
        <>
          <div className={styles.selectedAddress}>
            <div className={styles.selectedTop}>
              <span className={styles.addressBadge}>
                {selectedAddress.addressType?.toUpperCase()}
              </span>

              <span className={styles.selectedBadge}>
                <FaCheckCircle />
                SELECTED
              </span>
            </div>

            <div className={styles.userDetails}>
              <strong>{selectedAddress.name}</strong>
              <strong>{selectedAddress.mobile}</strong>
            </div>

            <p>
              {selectedAddress.building}, {selectedAddress.locality}
              {selectedAddress.landmark && `, ${selectedAddress.landmark}`}
            </p>

            <p>
              {selectedAddress.city}, {selectedAddress.state} -{" "}
              <strong>{selectedAddress.pincode}</strong>
            </p>
          </div>

          {showAddressOptions && (
            <div className={styles.addressOptions}>
              <h4>Choose Delivery Address</h4>

              {addresses.map((address) => (
                <div
                  className={`${styles.addressItem} ${
                    selectedAddress._id === address._id
                      ? styles.activeAddress
                      : ""
                  }`}
                  key={address._id}
                >
                  <label>
                    <input
                      type="radio"
                      name="deliveryAddress"
                      checked={selectedAddress._id === address._id}
                      onChange={() => handleSelectAddress(address)}
                    />

                    <div>
                      <strong>
                        {address.name} ({address.addressType})
                      </strong>

                      <p>
                        {address.building}, {address.locality}
                      </p>

                      <p>
                        {address.city}, {address.state} - {address.pincode}
                      </p>

                      <p>Mobile: {address.mobile}</p>
                    </div>
                  </label>
                </div>
              ))}

              <button
                type="button"
                className={styles.addAnotherAddress}
                onClick={handleAddAddress}
              >
                + ADD A NEW ADDRESS
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AddressSection;
