import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import About from './pages/About'
import Account from './pages/Account'
import Admin from './pages/Admin'
import Blog from './pages/Blog'
import BlogDetails from './pages/BlogDetails'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Contact from './pages/Contact'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import ProductDetails from './pages/ProductDetails'
import Register from './pages/Register'
import Shop from './pages/Shop'
import Wishlist from './pages/Wishlist'
import FAQ from './pages/FAQ'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import './Scss/_theme.scss'
const App = () => {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='about' element={<About />} />
        <Route path='account' element={<Account />} />
        <Route path='admin' element={<Admin />} />
        <Route path='blog' element={<Blog />} />
        <Route path='blogdetails' element={<BlogDetails />} />
        <Route path='blogdetails/:id' element={<BlogDetails />} />       
        <Route path='cart' element={<Cart />} />
        <Route path='checkout' element={<Checkout />} />
        <Route path='contact' element={<Contact />} />
        <Route path='faq' element={<FAQ />} />
        <Route path='login' element={<Login />} />
        <Route path='notfound' element={<NotFound />} />
        <Route path='productdetails/:productdetailsID' element={<ProductDetails />} />
        <Route path='register' element={<Register />} />
        <Route path='shop' element={<Shop />} />
        <Route path='wishlist' element={<Wishlist />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  )
}

export default App
