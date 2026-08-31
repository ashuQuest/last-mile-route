import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../state/AuthContext.jsx";
import Logo from "./Logo.jsx";

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 glass sticky top-0 z-40 shadow-sm bg-gradient-to-r from-white/90 via-slate-50/90 to-white/90">
        <div className="mx-auto max-w-7xl flex items-center justify-between px-4 py-3 md:py-4">
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              className="relative"
              whileHover={{ y: -2 }}
            >
              <Logo size="default" />
              {/* small lightning bolt accent */}
              <motion.div
                className="absolute -right-2 -top-2 text-yellow-300 drop-shadow-[0_0_10px_rgba(250,250,115,0.9)]"
                initial={{ opacity: 0, scale: 0.4, rotate: -30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 250, damping: 18 }}
              >
                ⚡
              </motion.div>
            </motion.div>
            <div className="leading-tight">
              <div className="font-bold text-slate-900 text-lg gradient-text">Last Mile Delivery</div>
              <div className="text-xs text-slate-500">Fast • Reliable • Efficient</div>
            </div>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {user && (
              <>
                <Link
                  to="/app"
                  className="hidden md:block px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors font-medium"
                >
                  Dashboard
                </Link>
                <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-slate-50">
                  <div className="text-right">
                    <div className="font-semibold text-slate-900">{user.name}</div>
                    <span className="text-xs text-slate-500 capitalize">{user.role}</span>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn-secondary text-sm"
                >
                  Logout
                </button>
              </>
            )}
            {!user && (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary text-sm"
                >
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200 bg-white/80 backdrop-blur mt-12">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">About the App</h4>
              <p className="text-sm text-slate-600">
                A smart last mile delivery assistant to connect customers, stores, and riders with live tracking and instant updates.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">What You Can Do</h4>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>• Customers place orders and track every step</li>
                <li>• Partners accept jobs and update delivery status</li>
                <li>• Admins monitor operations in one overview</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Why It Helps</h4>
              <p className="text-sm text-slate-600">
                Reduce delivery delays, keep customers informed, and give partners a clear route from pickup to doorstep.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Contact Us</h4>
              <div className="text-sm text-slate-600 space-y-2">
                <a
                  href="mailto:lastmiledeliviry@gmail.com"
                  className="flex items-center gap-2 hover:text-blue-600 transition-colors group"
                >
                  <span className="text-lg">📧</span>
                  <span className="group-hover:underline">lastmiledeliviry@gmail.com</span>
                </a>
                <a
                  href="tel:+919709704019"
                  className="flex items-center gap-2 hover:text-blue-600 transition-colors group"
                >
                  <span className="text-lg">📞</span>
                  <span className="group-hover:underline">+91 9709704019</span>
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-200 pt-4 text-xs text-slate-500 flex flex-col md:flex-row justify-between items-center gap-2">
            <span>© {new Date().getFullYear()} Last Mile Delivery System. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <a
                href="mailto:lastmiledeliviry@gmail.com"
                className="hover:text-blue-600 transition-colors"
              >
                📧 Email Us
              </a>
              <a
                href="tel:+919709704019"
                className="hover:text-blue-600 transition-colors"
              >
                📞 Call Us
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;


