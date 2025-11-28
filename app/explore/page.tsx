"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLoading } from "@/components/LoadingProvider";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Clock, Search, User } from "lucide-react";
import LinkInteractions from '@/components/LinkInteractions';
import ImageModal from '@/components/ImageModal';

interface AdditionalLink {
  title: string;
  url: string;
  description?: string;
  thumbnail?: string;
}

interface UsefulItem {
  _id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  thumbnail?: string;
  createdAt: string;
  updatedAt: string;
  userId: {
    _id: string;
    name?: string;
    email: string;
    avatar?: string;
  };
  likes: number;
  comments: number;
  averageRating?: number;
  ratings?: any[];
  additionalLinks?: AdditionalLink[];
}

export default function ExplorePage() {
  const router = useRouter();
  const [items, setItems] = useState<UsefulItem[]>([]);
  const [isLocalLoading, setIsLocalLoading] = useState(true);
  const { isLoading, setIsLoading, setLoadingMessage } = useLoading();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [modalImage, setModalImage] = useState<{ src: string; alt: string; url?: string } | null>(null);

  const fetchItems = async (pageNum: number = 1) => {
    if (pageNum === 1) {
      setIsLoading(true);
      setLoadingMessage("Loading links...");
    }
    try {
      const res = await fetch(`/api/useful?page=${pageNum}&limit=10`);
      if (!res.ok) throw new Error("Failed to fetch items");
      const data = await res.json();
      if (pageNum === 1) {
        setItems(data.items);
      } else {
        setItems(prev => [...prev, ...data.items]);
      }
      setHasNextPage(data.hasNextPage);
    } catch (error) {
      console.error("Error fetching items:", error);
    } finally {
      setIsLocalLoading(false);
      if (pageNum === 1) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchItems(nextPage);
  };

  const filteredItems = items.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-3 sm:px-4 py-6 sm:py-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-green-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '3s'}}></div>
      </div>
      <div className="relative max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-3 sm:space-y-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
            Explore Links
          </h1>
          <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto px-2">
            Discover valuable resources shared by our community
          </p>
        </div>
        
        <div className="relative max-w-2xl mx-auto">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-2xl blur opacity-50"></div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              type="search"
              placeholder="Search for links, categories, or descriptions..."
              className="w-full pl-12 pr-4 py-4 bg-gray-900/80 border-white/10 rounded-2xl backdrop-blur-xl text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Links Grid */}
        <div className="space-y-4">
          {isLocalLoading ? (
            // Loading skeletons
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="p-4 bg-gray-800/50 border-gray-700">
                <div className="space-y-3">
                  <Skeleton className="h-4 w-3/4 bg-gray-700" />
                  <Skeleton className="h-4 w-full bg-gray-700" />
                  <div className="flex gap-4">
                    <Skeleton className="h-4 w-20 bg-gray-700" />
                    <Skeleton className="h-4 w-20 bg-gray-700" />
                  </div>
                </div>
              </Card>
            ))
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-gray-900/60 border border-white/10 rounded-2xl p-8 sm:p-12 backdrop-blur-xl max-w-md mx-auto">
                <Search className="h-12 w-12 sm:h-16 sm:w-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">No links found</h3>
                <p className="text-gray-400 mb-6 text-sm sm:text-base">
                  {searchQuery ? 'Try adjusting your search terms' : 'Be the first to share a valuable link'}
                </p>
                <Button 
                  className="bg-gradient-to-r from-green-500 to-blue-500"
                  onClick={() => router.push("/")}
                >
                  Add Your First Link
                </Button>
              </div>
            </div>
          ) : (
            filteredItems.map((item) => (
              <Card key={item._id} className="p-3 sm:p-4 bg-gray-800/50 border-gray-700 hover:bg-gray-800/80 transition-colors">
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                    {item.thumbnail && (
                      <div className="flex-shrink-0 relative group w-full sm:w-auto">
                        <button
                          onClick={() => setModalImage({ src: item.thumbnail!, alt: item.title })}
                          className="block w-full sm:w-auto"
                        >
                          <img 
                            src={item.thumbnail} 
                            alt={item.title}
                            className="w-full sm:w-32 h-32 sm:h-20 object-cover rounded-lg border border-gray-700 group-hover:border-green-400/50 transition-colors cursor-zoom-in"
                            loading="lazy"
                          />
                        </button>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute bottom-1 right-1 bg-green-500/80 hover:bg-green-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Visit
                        </a>
                      </div>
                    )}
                    <div className="flex-grow space-y-2">
                      <div className="flex flex-col sm:flex-row items-start justify-between gap-2">
                        <h3 className="text-base sm:text-lg font-semibold text-white">
                          {item.title}
                        </h3>
                        <Badge variant="outline" className="bg-gray-700/50 text-xs">
                          {item.category}
                        </Badge>
                      </div>
                      <p className="text-sm sm:text-base text-gray-300">{item.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => router.push(`/profile/${item.userId._id}`)}
                          className="flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition-colors group"
                        >
                          {item.userId.avatar ? (
                            <img
                              src={item.userId.avatar}
                              alt={item.userId.name || item.userId.email}
                              className="w-6 h-6 rounded-full object-cover border border-gray-600 group-hover:border-green-400/50"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-blue-400 flex items-center justify-center text-white text-xs font-bold">
                              {(item.userId.name || item.userId.email).charAt(0).toUpperCase()}
                            </div>
                          )}
                          <span>by {item.userId.name || item.userId.email.split('@')[0]}</span>
                        </button>
                        
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 hover:underline text-sm"
                        >
                          View Link →
                        </a>
                      </div>
                    </div>
                  </div>
                  
                  {item.additionalLinks && item.additionalLinks.length > 0 && (
                    <div className="mt-4 pl-4 border-l-2 border-gray-700">
                      <p className="text-sm text-gray-400 mb-2">Additional Links:</p>
                      <div className="space-y-2">
                        {item.additionalLinks.map((link, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            {link.thumbnail && (
                              <div className="relative group">
                                <button
                                  onClick={() => setModalImage({ src: link.thumbnail!, alt: link.title })}
                                  className="block"
                                >
                                  <img 
                                    src={link.thumbnail} 
                                    alt={link.title}
                                    className="w-16 h-10 object-cover rounded border border-gray-700 group-hover:border-green-400/50 transition-colors cursor-zoom-in"
                                    loading="lazy"
                                  />
                                </button>
                                <a
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="absolute inset-0 bg-green-500/0 hover:bg-green-500/20 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                                >
                                  <span className="text-white text-xs bg-green-500 px-1 rounded">Visit</span>
                                </a>
                              </div>
                            )}
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 hover:underline"
                            >
                              {link.title}
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <div className="flex items-center gap-1">
                        <Clock size={16} />
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      </div>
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

        {/* Load More Button */}
        {!isLoading && hasNextPage && (
          <div className="text-center pt-4">
            <Button
              variant="outline"
              onClick={loadMore}
              className="bg-gray-800/50 hover:bg-gray-800"
            >
              Load More
            </Button>
          </div>
        )}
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
