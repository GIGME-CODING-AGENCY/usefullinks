"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Link as LinkIcon, Star } from "lucide-react";
import LinkInteractions from "@/components/LinkInteractions";
import ImageModal from "@/components/ImageModal";

interface User {
  _id: string;
  name?: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

interface UsefulItem {
  _id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  thumbnail?: string;
  createdAt: string;
  likes: number;
  comments: number;
  averageRating?: number;
  ratings?: any[];
}

export default function UserProfilePage() {
  const params = useParams();
  const userId = params.userId as string;
  const [user, setUser] = useState<User | null>(null);
  const [userLinks, setUserLinks] = useState<UsefulItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalImage, setModalImage] = useState<{ src: string; alt: string; url?: string } | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const [userRes, linksRes] = await Promise.all([
          fetch(`/api/users/${userId}`),
          fetch(`/api/useful?userId=${userId}`)
        ]);

        if (userRes.ok) {
          const userData = await userRes.json();
          setUser(userData.user);
        }

        if (linksRes.ok) {
          const linksData = await linksRes.json();
          setUserLinks(linksData.items);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUserData();
    }
  }, [userId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="p-6 bg-gray-800/50 border-gray-700">
            <div className="flex items-center gap-4">
              <Skeleton className="w-20 h-20 rounded-full bg-gray-700" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-48 bg-gray-700" />
                <Skeleton className="h-4 w-32 bg-gray-700" />
              </div>
            </div>
          </Card>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 bg-gray-700" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-4 py-8 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-2">User Not Found</h1>
          <p className="text-gray-400">The user you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const avgRating = userLinks.length > 0 
    ? userLinks.reduce((sum, link) => sum + (link.averageRating || 0), 0) / userLinks.length 
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-4 py-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-green-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '3s'}}></div>
      </div>

      <div className="relative max-w-4xl mx-auto space-y-6">
        <Card className="p-6 bg-gray-800/50 border-gray-700 backdrop-blur-sm">
          <div className="flex items-center gap-6">
            <div className="relative">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name || user.email}
                  className="w-20 h-20 rounded-full object-cover border-2 border-green-400/30"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-blue-400 flex items-center justify-center text-white text-2xl font-bold">
                  {(user.name || user.email).charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            
            <div className="flex-grow">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                {user.name || user.email.split('@')[0]}
              </h1>
              <p className="text-gray-400 mb-3">{user.email}</p>
              
              <div className="flex items-center gap-6 text-sm text-gray-300">
                <div className="flex items-center gap-1">
                  <Calendar size={16} />
                  <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1">
                  <LinkIcon size={16} />
                  <span>{userLinks.length} Links</span>
                </div>
                {avgRating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star size={16} className="text-yellow-400" />
                    <span>{avgRating.toFixed(1)} Avg Rating</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Shared Links</h2>
          
          {userLinks.length === 0 ? (
            <Card className="p-8 bg-gray-800/50 border-gray-700 text-center">
              <p className="text-gray-400">This user hasn't shared any links yet.</p>
            </Card>
          ) : (
            userLinks.map((item) => (
              <Card key={item._id} className="p-4 bg-gray-800/50 border-gray-700 hover:bg-gray-800/80 transition-colors">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    {item.thumbnail && (
                      <button
                        onClick={() => setModalImage({ src: item.thumbnail!, alt: item.title, url: item.url })}
                        className="flex-shrink-0 group"
                      >
                        <img 
                          src={item.thumbnail} 
                          alt={item.title}
                          className="w-32 h-20 object-cover rounded-lg border border-gray-700 group-hover:border-green-400/50 transition-colors cursor-zoom-in"
                          loading="lazy"
                        />
                      </button>
                    )}
                    <div className="flex-grow space-y-2">
                      <div className="flex items-start justify-between">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-lg font-semibold text-blue-400 hover:text-blue-300 hover:underline"
                        >
                          {item.title}
                        </a>
                        <Badge variant="outline" className="bg-gray-700/50">
                          {item.category}
                        </Badge>
                      </div>
                      <p className="text-gray-300">{item.description}</p>
                      <p className="text-sm text-gray-400">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <LinkInteractions
                    itemId={item._id}
                    initialLikes={item.likes}
                    initialComments={item.comments}
                    initialRating={item.averageRating || 0}
                    initialRatingCount={item.ratings?.length || 0}
                  />
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      <ImageModal
        src={modalImage?.src || ""}
        alt={modalImage?.alt || ""}
        isOpen={!!modalImage}
        onClose={() => setModalImage(null)}
      />
    </div>
  );
}