import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout.jsx";
import { useAuth } from "../state/AuthContext.jsx";

const GuestLanding = () => {
  const { user, initialized } = useAuth();
  const navigate = useNavigate();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (initialized && user) {
      navigate("/app", { replace: true });
    }
  }, [user, initialized, navigate]);
  const features = [
    {
      icon: "🗺️",
      title: "Interactive Maps",
      description: "Real-time tracking with Leaflet maps and OpenStreetMap routing"
    },
    {
      icon: "📍",
      title: "Location Detection",
      description: "Automatic nearest store detection using geolocation API"
    },
    {
      icon: "🚚",
      title: "Live Tracking",
      description: "Watch deliveries move in real-time with live location updates"
    },
    {
      icon: "📦",
      title: "Order Management",
      description: "Complete order lifecycle from creation to delivery"
    },
    {
      icon: "⚡",
      title: "Route Optimization",
      description: "Blue route lines showing optimal paths from store to customer"
    },
    {
      icon: "👥",
      title: "Multi-Role Support",
      description: "Separate dashboards for customers, partners, and admins"
    }
  ];

  const roles = [
    {
      title: "Customer",
      description: "Order products, track deliveries, view order history",
      color: "from-blue-500 to-blue-600"
    },
    {
      title: "Delivery Partner",
      description: "Accept assignments, update status, track routes",
      color: "from-red-500 to-red-600"
    },
    {
      title: "Admin",
      description: "Manage orders, assign partners, monitor operations",
      color: "from-purple-500 to-purple-600"
    }
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white py-20 relative overflow-hidden">
        {/* Lightweight Lottie-style animation via embed */}
        <div className="pointer-events-none absolute inset-0 opacity-20 mix-blend-screen hidden md:block">
          <iframe
            title="Delivery animation"
            src="https://lottie.host/embed/9c9b9a4f-4e32-4ac7-8b8e-2a1a2d3b7c1a/best-delivery.json"
            className="w-full h-full"
            loading="lazy"
          />
        </div>
        <div className="mx-auto max-w-7xl px-4 relative z-10">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              Last Mile Delivery Simplified
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              One smart workspace to request pickups, assign riders, and track every parcel in real time.
            </p>
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              {!user ? (
                <>
                  <Link
                    to="/register"
                    className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-xl hover:scale-105"
                  >
                    Get Started Free
                  </Link>
                  <Link
                    to="/login"
                    className="bg-blue-500/20 backdrop-blur border-2 border-white/30 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-500/30 transition-all"
                  >
                    Sign In
                  </Link>
                </>
              ) : (
                <Link
                  to="/app"
                  className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-xl hover:scale-105"
                >
                  Go to Dashboard
                </Link>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Complete Last Mile Delivery Solution
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Everything you need to manage deliveries from start to finish
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                className="bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 border-2 border-slate-200 card-hover"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -6, boxShadow: "0 18px 45px rgba(15,23,42,0.15)" }}
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-blue-50/30">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Built for Everyone
            </h2>
            <p className="text-lg text-slate-600">
              Separate dashboards optimized for each user role
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {roles.map((role, idx) => (
              <motion.div
                key={idx}
                className="bg-white rounded-2xl p-8 border-2 border-slate-200 shadow-lg card-hover"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -8, scale: 1.02 }}
              >
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center text-white text-2xl font-bold mb-4`}>
                  {idx + 1}
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">{role.title}</h3>
                <p className="text-slate-600 mb-6">{role.description}</p>
                <Link
                  to="/register"
                  className={`inline-block bg-gradient-to-r ${role.color} text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all`}
                >
                  Get Started →
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Built with Modern Technology
            </h2>
            <p className="text-lg text-slate-600">
              Powered by the best tools in the industry
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "React + Vite", icon: "⚛️" },
              { name: "Node.js + Express", icon: "🟢" },
              { name: "MongoDB", icon: "🍃" },
              { name: "Leaflet Maps", icon: "🗺️" }
            ].map((tech, idx) => (
              <motion.div
                key={idx}
                className="bg-gradient-to-br from-slate-50 to-white rounded-xl p-6 border-2 border-slate-200 text-center card-hover"
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <div className="text-4xl mb-2">{tech.icon}</div>
                <div className="font-semibold text-slate-900">{tech.name}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of companies using our delivery platform
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!user ? (
              <>
                <Link
                  to="/register"
                  className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-xl hover:scale-105"
                >
                  Start Free Trial
                </Link>
                <Link
                  to="/login"
                  className="bg-blue-500/20 backdrop-blur border-2 border-white/30 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-500/30 transition-all"
                >
                  Request Demo
                </Link>
              </>
            ) : (
              <Link
                to="/app"
                className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-xl hover:scale-105"
              >
                Go to Dashboard
              </Link>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default GuestLanding;


