import { useState } from "react";
import { IoOptionsOutline } from "react-icons/io5";
import { IoMdClose } from "react-icons/io";
import { BsSortDown } from "react-icons/bs";
import Filter from "../filter/Filter";
import styles from "./MobileFilterSortBar.module.css";

const MobileFilterSortBar = ({
  filters,
  setFilters,
  sortOrder,
  setSortOrder,
  searchedProducts,
  isClothingCategory,
  showGenderFilter,
  activeFilterCount,
}) => {
  const [openSheet, setOpenSheet] = useState(null); // "sort" | "filter" | null

  const closeSheet = () => setOpenSheet(null);

  const handleSortSelect = (value) => {
    setSortOrder(value);
    closeSheet();
  };

  return (
    <>
      <div className={styles.bar}>
        <button
          type="button"
          className={styles.barBtn}
          onClick={() => setOpenSheet("sort")}
        >
          <BsSortDown className={styles.barIcon} />
          <span>Sort</span>
        </button>

        <div className={styles.divider} />

        <button
          type="button"
          className={styles.barBtn}
          onClick={() => setOpenSheet("filter")}
        >
          <IoOptionsOutline className={styles.barIcon} />
          <span>Filter</span>

          {activeFilterCount > 0 && (
            <span className={styles.badge}>{activeFilterCount}</span>
          )}
        </button>
      </div>

      {openSheet && (
        <>
          <div className={styles.backdrop} onClick={closeSheet} />

          <div className={styles.sheet}>
            <div className={styles.sheetHandle} />

            <div className={styles.sheetHeader}>
              <h3>{openSheet === "sort" ? "Sort By" : "Filters"}</h3>

              <button
                type="button"
                className={styles.closeBtn}
                onClick={closeSheet}
              >
                <IoMdClose />
              </button>
            </div>

            <div className={styles.sheetBody}>
              {openSheet === "sort" ? (
                <ul className={styles.sortList}>
                  <li
                    className={
                      sortOrder === "lowToHigh" ? styles.activeSort : ""
                    }
                    onClick={() => handleSortSelect("lowToHigh")}
                  >
                    Price -- Low to High
                  </li>

                  <li
                    className={
                      sortOrder === "highToLow" ? styles.activeSort : ""
                    }
                    onClick={() => handleSortSelect("highToLow")}
                  >
                    Price -- High to Low
                  </li>
                </ul>
              ) : (
                <Filter
                  products={searchedProducts}
                  filters={filters}
                  setFilters={setFilters}
                  isClothingCategory={isClothingCategory}
                  showGenderFilter={showGenderFilter}
                  showApplyButton={true}
                  onApply={closeSheet}
                />
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default MobileFilterSortBar;
