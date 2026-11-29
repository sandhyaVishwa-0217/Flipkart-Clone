import axios from "axios";

const api = axios.create({
  baseURL: "https://flipkart-clone-3u1t.onrender.com/api",
  withCredentials: true,
});

export default api;
