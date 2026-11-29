import { useEffect, useState } from "react";
import api from "../../api/axios";
import styles from "./SavedAddress.module.css";

const SavedAddress = ({ onAddressChange }) => {
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAddress = async () => {
      try {
        const response = await api.get("/user/get-addresses");

        if (response.data.success) {
          const addresses = response.data.addresses || [];
          const selected = addresses.find((item) => item.isDefault) || null;

          setAddress(selected);
          onAddressChange?.(selected);
        }
      } catch (error) {
        console.error("Fetch address error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAddress();
  }, []);

  if (loading) {
    return <div className={styles.addressbox}>Loading address...</div>;
  }

  return (
    <div className={styles.addressbox}>
      <div className={styles.head}>
        <h1 className={styles.headh1}>Deliver to:</h1>
        <span>{address?.addressType || ""}</span>
      </div>

      {address ? (
        <div className={styles.userData}>
          <h1 className={styles.usernameh1}>{address.name}</h1>

          <p className={styles.acutaladdressP}>
            {address.building}, {address.locality}, {address.city},{" "}
            {address.state} - {address.pincode}
          </p>

          <h3 className={styles.acutaladdressh3}>{address.mobile}</h3>
        </div>
      ) : (
        <p>No selected delivery address found.</p>
      )}
    </div>
  );
};

export default SavedAddress;
