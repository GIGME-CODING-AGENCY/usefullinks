"use client";

import { useLoading } from "@/components/LoadingProvider";

export default function Loading() {
  const { loadingMessage } = useLoading();
  
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-16 h-16 border-4 border-t-blue-500 border-r-transparent border-b-blue-500 border-l-transparent rounded-full animate-spin"></div>
        <p className="text-lg font-medium text-gray-500">{loadingMessage || "Loading..."}</p>
      </div>
    </div>
  );
}
