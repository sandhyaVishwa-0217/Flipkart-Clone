import styles from "./Allseller.module.css";

const sellers = [
  {
    id: "SLR001",
    name: "Rahul Sharma",
    email: "rahul@gmail.com",
    status: "Approved",
  },
  {
    id: "SLR002",
    name: "Priya Singh",
    email: "priya@gmail.com",
    status: "Pending",
  },
  {
    id: "SLR003",
    name: "Amit Verma",
    email: "amit@gmail.com",
    status: "Approved",
  },
  {
    id: "SLR004",
    name: "Sneha Patel",
    email: "sneha@gmail.com",
    status: "Rejected",
  },
  {
    id: "SLR005",
    name: "Rohit Yadav",
    email: "rohit@gmail.com",
    status: "Approved",
  },
];

function Allseller() {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2>All Sellers</h2>
          <p>Manage your registered sellers</p>
        </div>
        <button className={styles.addBtn}>+ Add Seller</button>
      </div>

      <div className={styles.searchContainer}>
        <input
          type="text"
          placeholder="Search by name or email..."
          className={styles.search}
        />
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Seller ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sellers.map((seller) => (
              <tr key={seller.id}>
                <td>{seller.id}</td>
                <td>{seller.name}</td>
                <td>{seller.email}</td>
                <td>
                  <span
                    className={`${styles.status} ${
                      seller.status === "Approved"
                        ? styles.approved
                        : seller.status === "Pending"
                          ? styles.pending
                          : styles.rejected
                    }`}
                  >
                    {seller.status}
                  </span>
                </td>
                <td>
                  <div className={styles.actions}>
                    <button className={styles.view}>View</button>
                    <button className={styles.edit}>Edit</button>
                    <button className={styles.delete}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.mobileContainer}>
        {sellers.map((seller) => (
          <div className={styles.card} key={seller.id}>
            <div className={styles.cardHeader}>
              <h3>{seller.name}</h3>
              <span
                className={`${styles.status} ${
                  seller.status === "Approved"
                    ? styles.approved
                    : seller.status === "Pending"
                      ? styles.pending
                      : styles.rejected
                }`}
              >
                {seller.status}
              </span>
            </div>
            <div className={styles.info}>
              <span>ID</span>
              <strong>{seller.id}</strong>
            </div>
            <div className={styles.info}>
              <span>Email</span>
              <strong>{seller.email}</strong>
            </div>
            <div className={styles.cardButtons}>
              <button className={styles.view}>View</button>
              <button className={styles.edit}>Edit</button>
              <button className={styles.delete}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Allseller;
