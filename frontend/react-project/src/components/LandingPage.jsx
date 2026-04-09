import React from "react";
import { ShieldCheck } from "lucide-react";
import { TypeAnimation } from "react-type-animation";

export default function LandingPage({ onEnter }) {
  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col items-center justify-center px-6">

      {/* Logo */}
      <div className="mb-6 bg-blue-600 p-5 rounded-3xl shadow-xl">
        <ShieldCheck size={40} />
      </div>

      {/* Title */}
      <h1 className="text-5xl font-bold text-center mb-4">
        CampusWatch
      </h1>

      <h2 className="text-xl text-blue-400 mb-6 text-center">
        Smart Campus Issue Management System
      </h2>

      {/* 🔥 Typing Effect */}
      <div className="text-lg text-center text-blue-300 mb-10">
        <TypeAnimation
          sequence={[
            "Report potholes instantly",
            2000,
            "Fix infrastructure faster",
            2000,
            "Track issues in real-time",
            2000,
            "Lost something? Find it here",
            2000,
          ]}
          speed={50}
          repeat={Infinity}
        />
      </div>

      {/* CTA Buttons */}
      <div className="flex gap-4">
        <button
          onClick={() => onEnter(false)}
          className="bg-blue-600 px-6 py-3 rounded-xl"
        >
          Login
        </button>

        <button
          onClick={() => onEnter(true)}
          className="bg-white text-black px-6 py-3 rounded-xl"
        >
          Register
        </button>
      </div>

      {/* Footer */}
      <p className="text-sm text-gray-400 mt-10 text-center">
        AI-powered campus monitoring • Real-time tracking • Smart reporting
      </p>
    </div>
  );
}