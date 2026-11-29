import React from 'react'
import styles from "./Banner.module.css"

const Banner = () => {
  return (
    <div className={styles.bannercontainer}>
      <h1 className={styles.bannercontainerH1}>Brands in Spotlight</h1>
      <div className={styles.Bannerimg}>
        <img src="https://rukminim1.flixcart.com/fk-p-flap/3200/1560/image/7aa9b9505fac3dbe.jpg?q=60" alt="" />
      </div>
    </div>
  )
}

export default Banner
