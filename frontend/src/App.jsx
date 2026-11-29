import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import ProfilePage from "./pages/ProfilePage/ProfilePage.jsx";
import CartPage from "./pages/cartPage/cartPage.jsx";
import Navbar from "./components/navbar/Navbar.jsx";
import HomePage from "./pages/HomePage/HomePage.jsx";
import ProductDetailPage from "./pages/productDetailPage/ProductDetailPage.jsx";
import CreateProduct from "./pages/createPage/CreateProduct.jsx";
import CheckOutPage from "./pages/CheckOutPage/CheckOutPage.jsx";
import ProductListingPage from "./pages/ProductListingPage/ProductListingPage.jsx";
import MyOrder from "./pages/MyOrderPage/MyOrder.jsx";
import SellerDashboard from "./pages/Sellerdashboard/Sellerdashboard.jsx";
import Allseller from "./pages/Allseller/Allseller.jsx";
import Admin from "./pages/admin/Admin.jsx";
import Reviews from "./pages/review/Reviews.jsx";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute.jsx";
import Register from "./pages/Register/Registration.jsx";
import Login from "./pages/Login/Login.jsx";
import BecomeSeller from "./pages/BecomeSeller/BecomeSeller.jsx";
import PaymentPage from "./pages/PaymentPage/PaymentPage.jsx";
import Footer from "./components/Footer/Footer.jsx";
import PublicRoute from "./components/PublicRoute/PublicRoute.jsx";

function Layout() {
  const location = useLocation();
  const hideLayout = [
    "/login",
    "/register",
    "/admin/dashboard",
    "/seller/dashboard",
    "/payment",
  ].includes(location.pathname);

  return (
    <>
      {!hideLayout && <Navbar />}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckOutPage />} />
          <Route path="/my-orders" element={<MyOrder />} />
          <Route path="/create-product" element={<CreateProduct />} />
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route path="/admin/dashboard" element={<Admin />} />
          <Route path="/become-seller" element={<BecomeSeller />} />
        </Route>

        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/products" element={<ProductListingPage />} />
        <Route path="/checkout" element={<CheckOutPage />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/sellers" element={<Allseller />} />
        <Route path="/reviews" element={<Reviews />} />
      </Routes>

      {!hideLayout && (
        <>
          <div className="footerSpacing"></div>
          <Footer />
        </>
      )}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;
