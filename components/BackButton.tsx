"use client";
import React from "react";

export default function BackButton() {
  return (
    <button
      type="button"
      onClick={() => window.history.back()}
      className="group flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-green-400/50 transition-all duration-200 hover:scale-105 opacity-100"
    >
      <svg className="h-3.5 w-3.5 text-gray-400 group-hover:text-green-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
      <span className="text-xs text-gray-400 group-hover:text-white transition-colors">Back</span>
    </button>
  );
}
