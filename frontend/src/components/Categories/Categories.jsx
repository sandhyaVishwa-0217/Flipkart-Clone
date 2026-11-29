import {FaTshirt,FaLaptop,FaShoePrints,} from "react-icons/fa";
import { HiOutlineShoppingBag } from "react-icons/hi";
import {MdOutlineFaceRetouchingNatural,MdKitchen,} from "react-icons/md";
import { useNavigate } from "react-router-dom";
import styles from "./Categories.module.css";

function CategoryBar() {
  const navigate = useNavigate();

  const categories = [
    {
      id: 1,
      name: "clothing",
      icon: <FaTshirt />,
    },
    {
      id: 2,
      name: "footwear",
      icon: <FaShoePrints />,
    },
    {
      id: 3,
      name: "electronics",
      icon: <FaLaptop />,
    },
    {
      id: 4,
      name: "kitchen",
      icon: <MdKitchen />,
    },
    {
      id: 5,
      name: "Beauty",
      icon: <MdOutlineFaceRetouchingNatural />,
    },
    {
      id: 6,
      name: "Bags & Backpacks",
      icon: <HiOutlineShoppingBag />,
    },
  ];

  return (
    <div className={styles["category-bar"]}>
      {categories.map((curelem) => {
        return (
          <div
            key={curelem.id}
            className={styles.category}
            onClick={() =>
              navigate(
                `/products?category=${encodeURIComponent(curelem.name)}`
              )
            }
          >
            <span className={styles.icon}>{curelem.icon}</span>
            <p className={styles.categoryP}>{curelem.name}</p>
          </div>
        );
      })}
    </div>
  );
}

export default CategoryBar;
