import React from "react";
import { motion } from "framer-motion";

const StatsCard = ({ icon, title, value, subtitle, color = "blue", trend }) => {
  const colorClasses = {
    blue: "from-blue-500 to-blue-600",
    green: "from-green-500 to-green-600",
    purple: "from-purple-500 to-purple-600",
    red: "from-red-500 to-red-600",
    yellow: "from-yellow-500 to-yellow-600",
    indigo: "from-indigo-500 to-indigo-600",
  };

  return (
    <motion.div
      className="bg-white rounded-xl border-2 border-slate-200 p-5 shadow-lg card-hover relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -4, scale: 1.01 }}
    >
      {/* subtle moving light sweep */}
      <div className="pointer-events-none absolute -inset-1 opacity-0 hover:opacity-60 transition-opacity duration-300">
        <div className="absolute -left-32 top-0 h-full w-32 bg-gradient-to-b from-white/40 via-white/5 to-transparent blur-2 animate-[spin_4s_linear_infinite]" />
      </div>
      <div className="flex items-center justify-between mb-3">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center text-white text-xl shadow-lg`}>
          {icon}
        </div>
        {trend && (
          <div className={`text-xs font-semibold px-2 py-1 rounded-full ${
            trend > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }`}>
            {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-sm text-slate-600 mb-1">{title}</p>
        <p className="text-3xl font-bold text-slate-900">{value}</p>
        {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      </div>
    </motion.div>
  );
};

export default StatsCard;

