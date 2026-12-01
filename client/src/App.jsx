
import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./Compnents/Navbar/Navbar";
import Footer from "./Compnents/Footer/footer";

// Automatically scroll to the top whenever the page changes
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname]);

  return null;
}

// Lazy-loaded pages
const Home = lazy(() => import("./Pages/Home/Home"));
const Login = lazy(() => import("./Pages/Login/Login"));
const ForgotPassword = lazy(() => import("./Pages/ForgotPassword/ForgotPassword"));
const ResetPassword = lazy(() => import("./Pages/ResetPassword/ResetPassword"));
const Register = lazy(() => import("./Pages/Register/Register"));
const Events = lazy(() => import("./Pages/Event/Events"));
const EventDetails = lazy(() => import("./Pages/EventDetails/EventDetails"));
const Dashboard = lazy(() => import("./Pages/Dashboard/Dashboard"));
const MyBookings = lazy(() => import("./Pages/MyBooking/MyBookings"));
const CreateEvent = lazy(() => import("./Pages/CreateEvents/CreateEvent"));
const Ticket = lazy(() => import("./Pages/Ticket/Ticket"));
const VerifyTicket = lazy(() => import("./Pages/VerifyTicket/VerifyTicket"));
const NotFound = lazy(() => import("./Pages/NotFound/NotFound"));
const About = lazy(() => import("./Pages/About/About.jsx"));
const ManageEvents = lazy(() => import("./Pages/ManageEvents/ManageEvents"));
const ManageBookings = lazy(() => import("./Pages/ManageBookings/ManageBookings"));
const QRScanner = lazy(() => import("./Pages/QRScanner/QRScanner"));
const Payment = lazy(() => import("./Pages/Payment/Payment"));
const Contact = lazy(() => import("./Pages/Contact/Contact"));
const FAQ = lazy(() => import("./Pages/FAQ/FAQ"));
const Terms = lazy(() => import("./Pages/Terms/Terms"));
const PrivacyPolicy = lazy(() => import("./Pages/PrivacyPolicy/PrivacyPolicy"));

function App() {
  return (
    <>
      <ScrollToTop />

      <Navbar />

      <Suspense fallback={<div>Loading page...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/register" element={<Register />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/create-event" element={<CreateEvent />} />
          <Route path="/ticket/:id" element={<Ticket />} />
          <Route path="/verify-ticket/:ticketCode" element={<VerifyTicket />} />
          <Route path="/about" element={<About />} />
          <Route path="/manage-events" element={<ManageEvents />} />
          <Route path="/manage-bookings" element={<ManageBookings />} />
          <Route path="/qr-scanner" element={<QRScanner />} />
          <Route path="/payment/:id" element={<Payment />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>

      <Footer />
    </>
  );
}

export default App;
