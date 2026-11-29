import { useState } from "react";
import styles from "./ProfileContent.module.css";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";

const ProfileContent = () => {
  const { user, setUser } = useAuth();

  const getNameParts = (name = "") => {
    const parts = name.trim().split(" ");

    return {
      firstName: parts[0] || "",
      lastName: parts.slice(1).join(" "),
    };
  };

  const [editSection, setEditSection] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    gender: "",
    mobile: "",
  });

  const handleEdit = (section) => {
    const nameParts = getNameParts(user.name);

    setFormData({
      firstName: nameParts.firstName,
      lastName: nameParts.lastName,
      gender: user.gender || "",
      mobile: user.mobile || "",
    });

    setErrors({});
    setSuccess("");
    setEditSection(section);
  };

  const handleCancel = () => {
    setEditSection("");
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleSave = async () => {
    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();
    const mobile = formData.mobile.trim();

    const newErrors = {};

    if (editSection === "name") {
      if (!firstName) {
        newErrors.firstName = "First name is required.";
      }

      if (!lastName) {
        newErrors.lastName = "Last name is required.";
      }
    }

    if (editSection === "gender" && !formData.gender) {
      newErrors.gender = "Please select your gender.";
    }

    if (editSection === "mobile" && !/^[6-9]\d{9}$/.test(mobile)) {
      newErrors.mobile = "Enter a valid 10-digit mobile number.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setSaving(true);
      setErrors({});
      setSuccess("");

      const response = await api.put("/user/profile", {
        firstName,
        lastName,
        gender: formData.gender,
        mobile,
        dob: user.dob || "",
      });

      setUser((prev) => ({
        ...prev,
        ...response.data.profile,
      }));

      setEditSection("");
      setSuccess("Profile updated successfully!");
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to update profile. Please try again.";

      if (editSection === "name") {
        setErrors({ firstName: message });
      } else if (editSection === "gender") {
        setErrors({ gender: message });
      } else if (editSection === "mobile") {
        setErrors({ mobile: message });
      }
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return <div className={styles.profileContent}>Loading profile...</div>;
  }

  return (
    <div className={styles.profileContent}>
      {success && <p className={styles.successMessage}>{success}</p>}

     
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3>Personal Information</h3>

          {editSection !== "name" && (
            <button
              className={styles.editButton}
              onClick={() => handleEdit("name")}
            >
              Edit
            </button>
          )}
        </div>

        <div className={styles.nameFields}>
          <div className={styles.field}>
            <label>First Name</label>

            {editSection === "name" ? (
              <>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Enter first name"
                />

                {errors.firstName && (
                  <p className={styles.errorMessage}>{errors.firstName}</p>
                )}
              </>
            ) : (
              <div className={styles.fieldValue}>
                {getNameParts(user.name).firstName || "-"}
              </div>
            )}
          </div>

          <div className={styles.field}>
            <label>Last Name</label>

            {editSection === "name" ? (
              <>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Enter last name"
                />

                {errors.lastName && (
                  <p className={styles.errorMessage}>{errors.lastName}</p>
                )}
              </>
            ) : (
              <div className={styles.fieldValue}>
                {getNameParts(user.name).lastName || "-"}
              </div>
            )}
          </div>
        </div>

        {editSection === "name" && (
          <div className={styles.actionButtons}>
            <button
              className={styles.saveButton}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "SAVE"}
            </button>

            <button
              className={styles.cancelButton}
              onClick={handleCancel}
              disabled={saving}
            >
              CANCEL
            </button>
          </div>
        )}
      </div>

      
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3>Your Gender</h3>

          {editSection !== "gender" && (
            <button
              className={styles.editButton}
              onClick={() => handleEdit("gender")}
            >
              Edit
            </button>
          )}
        </div>

        {editSection === "gender" ? (
          <>
            <div className={styles.genderOptions}>
              {["Male", "Female", "Other"].map((gender) => (
                <label className={styles.genderOption} key={gender}>
                  <input
                    type="radio"
                    name="gender"
                    value={gender}
                    checked={formData.gender === gender}
                    onChange={handleChange}
                  />

                  <span>{gender}</span>
                </label>
              ))}
            </div>

            {errors.gender && (
              <p className={styles.errorMessage}>{errors.gender}</p>
            )}
          </>
        ) : (
          <div className={styles.field}>
            <div className={styles.fieldValue}>{user.gender || "-"}</div>
          </div>
        )}

        {editSection === "gender" && (
          <div className={styles.actionButtons}>
            <button
              className={styles.saveButton}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "SAVE"}
            </button>

            <button
              className={styles.cancelButton}
              onClick={handleCancel}
              disabled={saving}
            >
              CANCEL
            </button>
          </div>
        )}
      </div>

   
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3>Email Address</h3>
        </div>

        <div className={styles.field}>
          <div className={styles.fieldValue}>{user.email || "-"}</div>
        </div>
      </div>

      
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3>Mobile Number</h3>

          {editSection !== "mobile" && (
            <button
              className={styles.editButton}
              onClick={() => handleEdit("mobile")}
            >
              Edit
            </button>
          )}
        </div>

        <div className={styles.field}>
          {editSection === "mobile" ? (
            <>
              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="Enter mobile number"
                maxLength={10}
              />

              {errors.mobile && (
                <p className={styles.errorMessage}>{errors.mobile}</p>
              )}
            </>
          ) : (
            <div className={styles.fieldValue}>{user.mobile || "-"}</div>
          )}
        </div>

        {editSection === "mobile" && (
          <div className={styles.actionButtons}>
            <button
              className={styles.saveButton}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "SAVE"}
            </button>

            <button
              className={styles.cancelButton}
              onClick={handleCancel}
              disabled={saving}
            >
              CANCEL
            </button>
          </div>
        )}
      </div>

     
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3>Account Role</h3>
        </div>

        <div className={styles.field}>
          <div className={styles.fieldValue}>{user.role || "user"}</div>
        </div>
      </div>

    
      <div className={styles.faqSection}>
        <h3>FAQs</h3>

        <div className={styles.faqItem}>
          <h4>What happens when I update my personal information?</h4>

          <p>
            Your updated information will be reflected in your account wherever
            your profile details are displayed.
          </p>
        </div>

        <div className={styles.faqItem}>
          <h4>Can I change my email address or account role?</h4>

          <p>
            Email address and account role cannot be changed from this page.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfileContent;
