import { useState } from "react";
import styles from "./CreateProduct.module.css";

const CreateProduct = () => {
  const [product, setProduct] = useState({
    title: "",
    brand: "",
    category: "",
    price: "",
    discount: "",
    stock: "",
    image: "",
    description: "",
  });

  const handleChange = (e) => {
    setProduct({
      ...product,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log(product);

    alert("Product Created Successfully");
  };

  return (
    <div className={styles.container}>
      <div className={styles.formBox}>
        <h2>Create Product</h2>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label>Product Name</label>
            <input
              type="text"
              name="title"
              placeholder="Enter product name"
              value={product.title}
              onChange={handleChange}
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Brand</label>
            <input
              type="text"
              name="brand"
              placeholder="Brand"
              value={product.brand}
              onChange={handleChange}
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Category</label>

            <select
              name="category"
              value={product.category}
              onChange={handleChange}
            >
              <option value="">Select Category</option>
              <option>Electronics</option>
              <option>Fashion</option>
              <option>Mobiles</option>
              <option>Furniture</option>
              <option>Grocery</option>
            </select>
          </div>

          <div className={styles.row}>
            <div className={styles.inputGroup}>
              <label>Price</label>

              <input
                type="number"
                name="price"
                placeholder="Price"
                value={product.price}
                onChange={handleChange}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>Discount %</label>

              <input
                type="number"
                name="discount"
                placeholder="Discount"
                value={product.discount}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Image URL</label>

            <input
              type="text"
              name="image"
              placeholder="Paste image url"
              value={product.image}
              onChange={handleChange}
            />
          </div>

          {product.image && (
            <div className={styles.preview}>
              <img src={product.image} alt="preview" />
            </div>
          )}

          <div className={styles.inputGroup}>
            <label>Description</label>

            <textarea
              rows="5"
              name="description"
              placeholder="Write product description"
              value={product.description}
              onChange={handleChange}
            ></textarea>
          </div>

          <button className={styles.btn} type="submit">
            Create Product
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateProduct;
