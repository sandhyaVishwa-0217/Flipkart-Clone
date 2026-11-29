import style from "./SortBy.module.css";

const SortBy = ({ sortOrder, setSortOrder }) => {
  return (
    <div className={style.sortcontainer}>
      <h1 className={style.sortcontainerh1}>Sort By</h1>

      <ul className={style.sortlist}>
        <li
          className={sortOrder === "lowToHigh" ? style.active : ""}
          onClick={() => setSortOrder("lowToHigh")}
        >
          <p>Price -- Low to High</p>
        </li>

        <li
          className={sortOrder === "highToLow" ? style.active : ""}
          onClick={() => setSortOrder("highToLow")}
        >
          <p>Price -- High to Low</p>
        </li>
      </ul>
    </div>
  );
};

export default SortBy;
