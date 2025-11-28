"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../app/auth-context";
import BackButton from "./BackButton";
import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "../components/ui/dropdown-menu";
import { Avatar, AvatarImage, AvatarFallback } from "../components/ui/avatar";
import { UserCircle, ShieldAlert, LogIn, UserPlus, Link2, Bookmark, Settings, Home, Moon, Sun, Sparkles, User, Users } from "lucide-react";
import { LogoutButton } from "../components/ui/logout-button";

const toggleTheme = () => {
  const html = document.documentElement;
  if (html.classList.contains("dark")) {
    html.classList.remove("dark");
    localStorage.setItem("theme", "light");
  } else {
    html.classList.add("dark");
    localStorage.setItem("theme", "dark");
  }
};

export default function NavBar() {
  const { user, loading } = useAuth();
  const [friendRequestCount, setFriendRequestCount] = useState(0);

  useEffect(() => {
    const updateFriendRequestCount = () => {
      if (user) {
        fetch('/api/friends')
          .then(res => res.json())
          .then(data => {
            if (data.receivedRequests) {
              setFriendRequestCount(data.receivedRequests.length);
            }
          })
          .catch(() => {});
      }
    };
    
    updateFriendRequestCount();
    
    // Listen for focus events to refresh count when returning to tab
    window.addEventListener('focus', updateFriendRequestCount);
    return () => window.removeEventListener('focus', updateFriendRequestCount);
  }, [user]);

  return (
    <nav className="w-full mb-0 px-3 py-1 border-b border-white/10 bg-gray-900/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
        <div className="flex items-center space-x-2">
          <BackButton />
          <div className="hidden md:flex items-center space-x-1">
            <Sparkles className="h-4 w-4 text-green-400" />
            <span className="text-sm font-semibold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              UsefulLinks
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {!loading && (
            <>
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-7 w-7 rounded-full ring-2 ring-transparent hover:ring-green-400/50 transition-all">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={(user.avatar && user.avatar.trim()) ? user.avatar : ""} alt={user.name || user.email} />
                        <AvatarFallback className="bg-gradient-to-br from-green-400 to-blue-400 text-white font-semibold">
                          {user.name ? user.name[0] : user.email[0]}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-48 bg-gray-900/95 border-white/10 backdrop-blur-xl" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal p-2">
                      <div className="flex flex-col space-y-1">
                        <p className="text-xs font-semibold text-white truncate">{user.name || user.email}</p>
                        <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
                        <div className="flex items-center space-x-1 mt-1">
                          <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
                          <span className="text-xs text-green-400">Online</span>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem asChild className="hover:bg-white/5">
                      <a href="/" className="flex items-center gap-2 p-2">
                        <Home className="h-4 w-4 text-green-400" />
                        <span>Home</span>
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="hover:bg-white/5">
                      <a href="/my-links" className="flex items-center gap-2 p-2">
                        <Link2 className="h-4 w-4 text-blue-400" />
                        <span>My Links</span>
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="hover:bg-white/5">
                      <a href="/explore" className="flex items-center gap-2 p-2">
                        <Sparkles className="h-4 w-4 text-blue-400" />
                        <span>Explore</span>
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="hover:bg-white/5">
                      <a href="/bookmarks" className="flex items-center gap-2 p-2">
                        <Bookmark className="h-4 w-4 text-green-400" />
                        <span>Bookmarks</span>
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="hover:bg-white/5">
                      <a href="/collections" className="flex items-center gap-2 p-2">
                        <Bookmark className="h-4 w-4 text-blue-400" />
                        <span>Collections</span>
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="hover:bg-white/5">
                      <a href="/friends" className="flex items-center gap-2 p-2">
                        <Users className="h-4 w-4 text-green-400" />
                        <span>Friends</span>
                        {friendRequestCount > 0 && (
                          <div className="ml-auto h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                            {friendRequestCount}
                          </div>
                        )}
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem asChild className="hover:bg-white/5">
                      <a href={`/profile/${user.id}`} className="flex items-center gap-2 p-2">
                        <User className="h-4 w-4 text-green-400" />
                        <span>My Profile</span>
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="hover:bg-white/5">
                      <a href="/settings" className="flex items-center gap-2 p-2">
                        <Settings className="h-4 w-4 text-gray-400" />
                        <span>Settings</span>
                      </a>
                    </DropdownMenuItem>
                    {(user as any).isAdmin && (
                      <>
                        <DropdownMenuSeparator className="bg-white/10" />
                        <DropdownMenuItem asChild className="hover:bg-blue-500/10">
                          <a href="/admin" className="flex items-center gap-2 p-2">
                            <ShieldAlert className="h-4 w-4 text-blue-400" />
                            <span className="text-blue-400">Admin Dashboard</span>
                          </a>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem onClick={toggleTheme} className="hover:bg-white/5 p-2">
                      <div className="flex items-center gap-2">
                        <Sun className="h-4 w-4 text-yellow-400" />
                        <span>Toggle Theme</span>
                      </div>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="hover:bg-red-500/10">
                      <LogoutButton />
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm" asChild className="hover:bg-white/5">
                    <a href="/login" className="flex items-center gap-2">
                      <LogIn className="h-4 w-4" />
                      <span className="hidden sm:inline">Log In</span>
                    </a>
                  </Button>
                  <Button size="sm" asChild className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600">
                    <a href="/signup" className="flex items-center gap-2">
                      <UserPlus className="h-4 w-4" />
                      <span className="hidden sm:inline">Sign Up</span>
                    </a>
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
