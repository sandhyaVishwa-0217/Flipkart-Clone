
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import styles from "./Homeslider.module.css";

const banners = [
  {
    id: 1,
    image: "https://rukminim2.flixcart.com/fk-p-flap/1600/780/image/235299014d7f9ea6.png?q=80",
    category: "electronics",
  },
  {
    id: 2,
    image: "https://rukminim1.flixcart.com/fk-p-flap/1600/780/image/23f70e6dd83435ed.jpg?q=80",
    category: "clothing",
  },
  {
    id: 3,
    image: "https://rukminim1.flixcart.com/fk-p-flap/3200/1560/image/a70dc6dbede13d7b.jpg?q=60",
    category: "footwear",
  },
  {
    id: 4,
    image: "https://rukminim1.flixcart.com/fk-p-flap/1600/780/image/418e5242d86f5abc.png?q=80",
    category: "electronics",
  },
  {
    id: 5,
    image: "https://rukminim1.flixcart.com/fk-p-flap/896/438/image/683a33f9c23a09e5.jpg?q=60",
    category: "clothing",
  },
  {
    id: 6,
    image: "https://rukminim1.flixcart.com/fk-p-flap/1600/780/image/4f3afb71e6c07310.jpg?q=80",
    category: "footwear",
  },
];

const Homeslider = () => {
  const sliderRef = useRef(null);
  const [canMoveLeft, setCanMoveLeft] = useState(false);
  const [canMoveRight, setCanMoveRight] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const dragStart = useRef(0);
  const scrollStart = useRef(0);
  const hasDragged = useRef(false);

  const navigate = useNavigate();

  const updateButtons = () => {
    const slider = sliderRef.current;
    if (!slider) return;

    setCanMoveLeft(slider.scrollLeft > 2);
    setCanMoveRight(
      slider.scrollLeft < slider.scrollWidth - slider.clientWidth - 2
    );
  };

  const getScrollAmount = () => {
    const slider = sliderRef.current;
    if (!slider) return 300;

    const card = slider.querySelector(`.${styles.heroimg}`);
    const gap = window.innerWidth <= 768 ? 16 : 32;

    return card ? card.offsetWidth + gap : 300;
  };

  const moveLeft = () => {
    sliderRef.current?.scrollBy({
      left: -getScrollAmount(),
      behavior: "smooth",
    });
  };

  const moveRight = () => {
    sliderRef.current?.scrollBy({
      left: getScrollAmount(),
      behavior: "smooth",
    });
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;

    dragStart.current = e.clientX;
    scrollStart.current = sliderRef.current.scrollLeft;
    hasDragged.current = false;

    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;

    const distance = e.clientX - dragStart.current;

    if (Math.abs(distance) > 5) {
      hasDragged.current = true;
    }

    sliderRef.current.scrollLeft = scrollStart.current - distance;
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    updateButtons();
  };

  const handleClick = (e, category) => {
    if (hasDragged.current) {
      e.preventDefault();
      e.stopPropagation();
      hasDragged.current = false;
      return;
    }

    navigate(`/products?category=${encodeURIComponent(category)}`);
  };

  return (
    <div className={styles.heroSection}>
      <div
        className={`${styles.sliderWindow} ${
          isDragging ? styles.dragging : ""
        }`}
        ref={sliderRef}
        onScroll={updateButtons}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className={styles.sliderTrack}>
          {banners.map((banner) => (
            <div
              key={banner.id}
              className={styles.heroimg}
              onClick={(e) => handleClick(e, banner.category)}
            >
              <img
                src={banner.image}
                alt={`${banner.category} offers`}
                draggable="false"
              />
            </div>
          ))}
        </div>
      </div>

      {canMoveLeft && (
        <button
          className={`${styles.arrow} ${styles.leftArrow}`}
          onClick={moveLeft}
          aria-label="Previous banner"
        >
          <FaChevronLeft />
        </button>
      )}

      {canMoveRight && (
        <button
          className={`${styles.arrow} ${styles.rightArrow}`}
          onClick={moveRight}
          aria-label="Next banner"
        >
          <FaChevronRight />
        </button>
      )}
    </div>
  );
};

export default Homeslider;
