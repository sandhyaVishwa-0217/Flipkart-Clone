import React, { useState } from "react";
import styles from "./Filter.module.css";
import { IoChevronDown } from "react-icons/io5";

const Filter = ({
  products = [],
  filters,
  setFilters,
  isClothingCategory = false,
  showGenderFilter = false,
  showApplyButton = false,
  onApply = () => {},
}) => {
  const [openSections, setOpenSections] = useState({
    brand: false,
    color: false,
    availability: false,
    material: false,
    gender: false,
  });

  const getUniqueValues = (field) => {
    return [
      ...new Set(
        products.map((product) => product[field]?.trim()).filter(Boolean),
      ),
    ].sort((a, b) => a.localeCompare(b));
  };

  const brands = getUniqueValues("brand");
  const colors = getUniqueValues("color");
  const materials = isClothingCategory ? getUniqueValues("material") : [];

  const genders = showGenderFilter
    ? [
        ...new Set(
          products
            .map((product) => product.gender?.toLowerCase())
            .filter(Boolean),
        ),
      ].sort()
    : [];

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleCheckboxChange = (field, value) => {
    setFilters((prev) => {
      const currentValues = prev[field] || [];

      const updatedValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];

      return {
        ...prev,
        [field]: updatedValues,
      };
    });
  };

  const handleGenderChange = (value) => {
    setFilters((prev) => ({
      ...prev,
      genders: [value],
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      brands: [],
      colors: [],
      minPrice: "",
      maxPrice: "",
      availability: [],
      materials: [],
      genders: [],
    });
  };

  const hasActiveFilters =
    filters.brands.length > 0 ||
    filters.colors.length > 0 ||
    filters.minPrice !== "" ||
    filters.maxPrice !== "" ||
    filters.availability.length > 0 ||
    filters.materials.length > 0 ||
    filters.genders.length > 0;

  const activeFilterCount =
    filters.brands.length +
    filters.colors.length +
    filters.availability.length +
    filters.materials.length +
    filters.genders.length +
    (filters.minPrice !== "" ? 1 : 0) +
    (filters.maxPrice !== "" ? 1 : 0);

  const renderCheckboxOptions = (field, options) => {
    if (options.length === 0) {
      return <p className={styles.noOptions}>No options available</p>;
    }

    return (
      <div className={styles.optionsList}>
        {options.map((option) => (
          <label className={styles.option} key={option}>
            <input
              type="checkbox"
              checked={(filters[field] || []).includes(option)}
              onChange={() => handleCheckboxChange(field, option)}
            />

            <span>{option}</span>
          </label>
        ))}
      </div>
    );
  };

  const renderGenderOptions = () => {
    if (genders.length === 0) {
      return <p className={styles.noOptions}>No options available</p>;
    }

    return (
      <div className={styles.optionsList}>
        {genders.map((option) => (
          <label className={styles.option} key={option}>
            <input
              type="radio"
              name="gender"
              checked={(filters.genders || [])[0] === option}
              onChange={() => handleGenderChange(option)}
            />

            <span>
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </span>
          </label>
        ))}
      </div>
    );
  };

  return (
    <div className={styles.filter}>
      <div className={styles.filterheading}>
        <div className={styles.filterTitle}>
          <h1 className={styles.filterh1}>Filters</h1>

          {hasActiveFilters && (
            <button
              type="button"
              className={styles.clearButton}
              onClick={clearAllFilters}
            >
              CLEAR ALL
            </button>
          )}
        </div>
      </div>

      <ul className={styles.filterUI}>
        <li className={styles.section}>
          <button
            type="button"
            className={styles.sectionHeader}
            onClick={() => toggleSection("brand")}
          >
            <span>BRAND</span>

            <IoChevronDown
              className={`${styles.filterdownarrow} ${
                openSections.brand ? styles.rotateArrow : ""
              }`}
            />
          </button>

          {openSections.brand && (
            <div className={styles.sectionContent}>
              {renderCheckboxOptions("brands", brands)}
            </div>
          )}
        </li>

        <li className={styles.section}>
          <button
            type="button"
            className={styles.sectionHeader}
            onClick={() => toggleSection("color")}
          >
            <span>COLOR</span>

            <IoChevronDown
              className={`${styles.filterdownarrow} ${
                openSections.color ? styles.rotateArrow : ""
              }`}
            />
          </button>

          {openSections.color && (
            <div className={styles.sectionContent}>
              {renderCheckboxOptions("colors", colors)}
            </div>
          )}
        </li>

        {showGenderFilter && (
          <li className={styles.section}>
            <button
              type="button"
              className={styles.sectionHeader}
              onClick={() => toggleSection("gender")}
            >
              <span>GENDER</span>

              <IoChevronDown
                className={`${styles.filterdownarrow} ${
                  openSections.gender ? styles.rotateArrow : ""
                }`}
              />
            </button>

            {openSections.gender && (
              <div className={styles.sectionContent}>
                {renderGenderOptions()}
              </div>
            )}
          </li>
        )}

        <li className={styles.section}>
          <button
            type="button"
            className={styles.sectionHeader}
            onClick={() => toggleSection("availability")}
          >
            <span>AVAILABILITY</span>

            <IoChevronDown
              className={`${styles.filterdownarrow} ${
                openSections.availability ? styles.rotateArrow : ""
              }`}
            />
          </button>

          {openSections.availability && (
            <div className={styles.sectionContent}>
              <label className={styles.option}>
                <input
                  type="checkbox"
                  checked={filters.availability.includes("In Stock")}
                  onChange={() =>
                    handleCheckboxChange("availability", "In Stock")
                  }
                />
                <span>In Stock</span>
              </label>
            </div>
          )}
        </li>

        {isClothingCategory && (
          <li className={styles.section}>
            <button
              type="button"
              className={styles.sectionHeader}
              onClick={() => toggleSection("material")}
            >
              <span>MATERIAL</span>

              <IoChevronDown
                className={`${styles.filterdownarrow} ${
                  openSections.material ? styles.rotateArrow : ""
                }`}
              />
            </button>

            {openSections.material && (
              <div className={styles.sectionContent}>
                {renderCheckboxOptions("materials", materials)}
              </div>
            )}
          </li>
        )}
      </ul>

      {showApplyButton && (
        <div className={styles.applyBar}>
          <button type="button" className={styles.applyBtn} onClick={onApply}>
            Apply Filters
            {activeFilterCount > 0 && ` (${activeFilterCount})`}
          </button>
        </div>
      )}
    </div>
  );
};

export default Filter;