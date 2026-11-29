import { useState } from "react";
import { useLocation } from "react-router-dom";
import styles from "./ProfilePage.module.css";
import ProfileSidebar from "../../components/ProfileSidebar/ProfileSidebar";
import ProfileContent from "../../components/ProfileContent/ProfileContent";
import ProfileAddress from "../../components/profileAddress/ProfileAddress";

const ProfilePage = () => {
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(
    location.state?.activeTab || "profile",
  );

  return (
    <div className={styles.profilePage}>
      <ProfileSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className={styles.mainContent}>
        {activeTab === "profile" && <ProfileContent />}

        {activeTab === "addresses" && (
          <ProfileAddress
            openAddressForm={location.state?.openAddressForm}
            returnTo={location.state?.returnTo}
          />
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
