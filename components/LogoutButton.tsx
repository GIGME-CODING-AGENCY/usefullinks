"use client";

import React from "react";
import { useAuth } from "../app/auth-context";
import { useLoading } from "./LoadingProvider";
import { LogOut } from "lucide-react";
import { DropdownMenuItem } from "./ui/dropdown-menu";

export function LogoutButton() {
  const { logout } = useAuth();
  const { setIsLoading, setLoadingMessage } = useLoading();

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      setLoadingMessage("Signing out...");
      await logout();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-3 cursor-pointer">
      <LogOut className="h-4 w-4" />
      <span>Log Out</span>
    </DropdownMenuItem>
  );
}
