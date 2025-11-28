"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useLoading } from "@/components/LoadingProvider";
import { useAuth } from "@/app/auth-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusIcon, XIcon, GlobeIcon, LockIcon, UsersIcon, LogIn, UserPlus } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";

interface AdditionalLink {
  title?: string;
  url: string;
  description?: string;
}

type Visibility = 'public' | 'private' | 'curated';

interface NewLinkForm {
  url: string;
  title: string;
  description: string;
  tags: string;
  visibility: Visibility;
  curatedUsers?: string[];
  additionalLinks: AdditionalLink[];
}

interface Friend {
  id: string;
  name: string;
  email: string;
}

export default function WelcomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showCuratedList, setShowCuratedList] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [isLoadingFriends, setIsLoadingFriends] = useState(false);
  const [newLink, setNewLink] = useState<NewLinkForm>({
    url: "",
    title: "",
    description: "",
    tags: "",
    visibility: "public",
    curatedUsers: [],
    additionalLinks: [],
  });

  useEffect(() => {
    if (showCuratedList) {
      fetchFriends();
    }
  }, [showCuratedList]);

  const fetchFriends = async () => {
    setIsLoadingFriends(true);
    try {
      const res = await fetch('/api/friends');
      if (!res.ok) throw new Error('Failed to fetch friends');
      const data = await res.json();
      setFriends(data.friends);
    } catch (error) {
      console.error('Error fetching friends:', error);
      toast.error('Could not load friend list');
    } finally {
      setIsLoadingFriends(false);
    }
  };

  const addAdditionalLink = () => {
    setNewLink(prev => ({
      ...prev,
      additionalLinks: [...(prev.additionalLinks || []), { url: "", title: "", description: "" }]
    }));
  };

  const removeAdditionalLink = (index: number) => {
    setNewLink(prev => ({
      ...prev,
      additionalLinks: (prev.additionalLinks || []).filter((_, i) => i !== index)
    }));
  };

  const updateAdditionalLink = (index: number, field: keyof AdditionalLink, value: string) => {
    setNewLink(prev => ({
      ...prev,
      additionalLinks: (prev.additionalLinks || []).map((link, i) => 
        i === index ? { ...link, [field]: value } : link
      )
    }));
  };

  const { setIsLoading, setLoadingMessage } = useLoading();

  const createLink = async () => {
    // Basic URL validation
    if (!newLink.url || !/^https?:\/\//i.test(newLink.url)) {
      alert('Please enter a valid URL starting with http:// or https://')
      return;
    }

    // Validate title and description
    if (!newLink.title.trim()) {
      alert('Please enter a title for the link');
      return;
    }

    if (!newLink.description.trim()) {
      alert('Please explain why this link is useful');
      return;
    }

    try {
      setIsLoading(true);
      setLoadingMessage("Adding your link...");
      // Validate curated list if selected
      if (newLink.visibility === 'curated' && (!newLink.curatedUsers || newLink.curatedUsers.length === 0)) {
        alert('Please select at least one user for your curated list');
        setIsLoading(false);
        return;
      }

      // Filter out incomplete additional links
      const validAdditionalLinks = (newLink.additionalLinks || [])
        .filter(link => link.url && link.title)
        .map(link => ({
          url: link.url.trim(),
          title: link.title?.trim() || '',
          description: link.description?.trim() || ''
        }));

      const res = await fetch('/api/useful', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: newLink.url.trim(),
          title: newLink.title.trim(),
          description: newLink.description.trim(),
          category: newLink.tags.split(',')[0]?.trim() || 'uncategorized',
          additionalLinks: validAdditionalLinks
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to add link');
      }
      
      toast.success('Link added successfully!');
      setShowCreateDialog(false);
      router.push('/explore');
    } catch (error) {
      console.error('Error creating link:', error);
      toast.error('Failed to save link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white relative overflow-hidden px-3 sm:px-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-green-500/20 to-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-500/20 to-green-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>
      {/* Hero Section */}
      <section className="relative py-12 sm:py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="relative">
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-green-400 via-blue-400 to-green-400 bg-clip-text text-transparent mb-6">
              Welcome to UsefulLinks
            </h1>
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-green-400 to-blue-400 rounded-full opacity-60"></div>
          </div>
          <p className="mt-8 text-xl md:text-2xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Curate, organize, and share valuable links with your community. 
            <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent font-semibold">Discover the future of link sharing.</span>
          </p>
        </motion.div>
      </section>

      {/* Get Started Section */}
      <section className="relative py-8 sm:py-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-col sm:flex-row justify-center gap-6 max-w-2xl mx-auto"
        >
          {user ? (
            <>
              <Button
                size="lg"
                className="relative group bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold py-4 px-8 rounded-2xl shadow-2xl hover:shadow-green-500/25 transition-all duration-300 hover:scale-105"
                onClick={() => setShowCreateDialog(true)}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-blue-400 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity"></div>
                <span className="relative flex items-center gap-2">
                  <PlusIcon className="h-5 w-5" />
                  Add Your First Link
                </span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="relative group border-2 border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold py-4 px-8 rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:border-green-400/50"
                onClick={() => router.push("/explore")}
              >
                <span className="relative flex items-center gap-2">
                  <GlobeIcon className="h-5 w-5" />
                  Explore Community
                </span>
              </Button>
            </>
          ) : (
            <>
              <Button
                size="lg"
                className="relative group bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold py-4 px-8 rounded-2xl shadow-2xl hover:shadow-green-500/25 transition-all duration-300 hover:scale-105"
                onClick={() => router.push('/signup')}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-blue-400 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity"></div>
                <span className="relative flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Get Started Free
                </span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="relative group border-2 border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold py-4 px-8 rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:border-green-400/50"
                onClick={() => router.push('/login')}
              >
                <span className="relative flex items-center gap-2">
                  <LogIn className="h-5 w-5" />
                  Sign In
                </span>
              </Button>
            </>
          )}
        </motion.div>
      </section>

      {/* Quick Tips Section */}
      <section className="py-8 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto"
        >
          {/* Card 1 */}
          <Card className="p-6">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-xl font-semibold text-teal-300">
                Quick Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0 space-y-2 text-gray-300">
              <p>• Save links from any page with one click</p>
              <p>• Organize links with collections and tags</p>
              <p>• Share curated lists or keep them private</p>
              <p>• Add notes and comments to each link</p>
              <p>• Use tags for fast filtering and discovery</p>
            </CardContent>
          </Card>

          {/* Card 2 */}
          <Card className="p-6">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-xl font-semibold text-teal-300">
                Get Started
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0">
              <p className="text-gray-300 mb-4">
                Start curating and sharing your valuable links today.
              </p>
              <Button
                variant="outline"
                className="w-full bg-gradient-to-br from-teal-400 to-green-500 hover:scale-105 transition-transform"
                onClick={() => router.push("/explore")}
              >
                Explore Links
              </Button>
            </CardContent>
          </Card>

          {/* Card 3 */}
          <Card className="p-6">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-xl font-semibold text-teal-300">
                Need Help?
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0">
              <p className="text-gray-300 mb-4">
                Contact our support team for assistance anytime.
              </p>
              <Button
                variant="outline"
                className="w-full bg-gradient-to-br from-teal-400 to-green-500 hover:scale-105 transition-transform"
                onClick={() => router.push("/support")}
              >
                Get Support
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </section>

      {/* Add Link Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl bg-gray-900 border-gray-800 flex flex-col max-h-[90vh] p-0">
          <DialogHeader className="px-6 py-4 border-b border-gray-800">
            <DialogTitle className="text-xl font-semibold text-white">Add a Link</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <div className="space-y-6">
              {/* Main Link Section */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="url" className="text-white font-medium">Main Link URL</Label>
                  <Input
                    id="url"
                    placeholder="https://example.com"
                    className="mt-2 placeholder:text-gray-400"
                    value={newLink.url}
                    onChange={(e) =>
                      setNewLink((prev) => ({ ...prev, url: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="title" className="text-white font-medium">Title</Label>
                  <p className="text-sm text-gray-300 mb-2">
                    A clear, descriptive headline (e.g., "AI Prompt Engineering Guide (Beginner Friendly)")
                  </p>
                  <Input
                    id="title"
                    className="mt-1 placeholder:text-gray-400"
                    value={newLink.title}
                    onChange={(e) =>
                      setNewLink((prev) => ({ ...prev, title: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="description" className="text-white font-medium">Why is this useful?</Label>
                  <p className="text-sm text-gray-300 mb-2">
                    Explain what users will learn, when to use it, and why it's valuable
                  </p>
                  <Textarea
                    id="description"
                    className="mt-1 placeholder:text-gray-400"
                    placeholder="Example: This guide gives a solid overview of how to structure prompts effectively for GPT-based models — great for newcomers."
                    value={newLink.description}
                    onChange={(e) =>
                      setNewLink((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="tags" className="text-white font-medium">Tags</Label>
                  <p className="text-sm text-gray-300 mb-2">
                    Add relevant tags to help others discover this resource
                  </p>
                  <Input
                    id="tags"
                    placeholder="ai, learning, productivity"
                    className="mt-1"
                    value={newLink.tags}
                    onChange={(e) =>
                      setNewLink((prev) => ({ ...prev, tags: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <Label className="text-white font-medium">Visibility</Label>
                  <p className="text-sm text-gray-300 mb-2">
                    Choose who can see this link
                  </p>
                  <TooltipProvider>
                    <div className="grid grid-cols-3 gap-2">
                      <Tooltip>
                        <TooltipTrigger>
                          <Button
                            type="button"
                            variant={newLink.visibility === 'public' ? 'default' : 'outline'}
                            className={`w-full flex items-center gap-2 ${newLink.visibility === 'public' ? 'bg-gradient-to-br from-teal-400 to-green-500' : ''}`}
                            onClick={() => setNewLink(prev => ({ ...prev, visibility: 'public' }))}
                          >
                            <GlobeIcon className="h-4 w-4" />
                            Public
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Everyone can see this link</p>
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger>
                          <Button
                            type="button"
                            variant={newLink.visibility === 'private' ? 'default' : 'outline'}
                            className={`w-full flex items-center gap-2 ${newLink.visibility === 'private' ? 'bg-gradient-to-br from-teal-400 to-green-500' : ''}`}
                            onClick={() => setNewLink(prev => ({ ...prev, visibility: 'private' }))}
                          >
                            <LockIcon className="h-4 w-4" />
                            Only Me
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Only you can see this link</p>
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger>
                          <Button
                            type="button"
                            variant={newLink.visibility === 'curated' ? 'default' : 'outline'}
                            className={`w-full flex items-center gap-2 ${newLink.visibility === 'curated' ? 'bg-gradient-to-br from-teal-400 to-green-500' : ''}`}
                            onClick={() => {
                              setNewLink(prev => ({ ...prev, visibility: 'curated' }));
                              setShowCuratedList(true);
                            }}
                          >
                            <UsersIcon className="h-4 w-4" />
                            Curated
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Share with specific people</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TooltipProvider>
                </div>

                {/* Selected Users Display */}
                {newLink.visibility === 'curated' && newLink.curatedUsers && newLink.curatedUsers.length > 0 && (
                  <div className="mt-2">
                    <div className="flex flex-wrap gap-2">
                      {newLink.curatedUsers.map(userId => {
                        const friend = friends.find(f => f.id === userId);
                        return friend ? (
                          <div key={userId} className="bg-gray-800 text-gray-200 px-2 py-1 rounded-full text-sm flex items-center gap-2">
                            {friend.name}
                            <button 
                              onClick={() => setNewLink(prev => ({
                                ...prev, 
                                curatedUsers: prev.curatedUsers?.filter(id => id !== userId)
                              }))}
                              className="hover:text-gray-400"
                            >
                              <XIcon className="h-3 w-3" />
                            </button>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Additional Links Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-white">Additional Resources</h4>
                    <p className="text-sm text-gray-300">
                      Optional: Add related links (docs, repos, videos, etc.)
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addAdditionalLink}
                    className="flex items-center gap-2"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Add Link
                  </Button>
                </div>

                {newLink.additionalLinks.map((link, index) => (
                  <div key={index} className="space-y-3 p-3 border rounded-lg">
                    <div className="flex justify-end">
                      <button
                        onClick={() => removeAdditionalLink(index)}
                        className="text-gray-400 hover:text-gray-50"
                      >
                        <XIcon className="h-4 w-4" />
                      </button>
                    </div>
                    <Input
                      placeholder="URL"
                      value={link.url}
                      onChange={(e) => updateAdditionalLink(index, 'url', e.target.value)}
                    />
                    <Input
                      placeholder="Title (optional)"
                      value={link.title}
                      onChange={(e) => updateAdditionalLink(index, 'title', e.target.value)}
                    />
                    <Input
                      placeholder="Short description (optional)"
                      value={link.description}
                      onChange={(e) => updateAdditionalLink(index, 'description', e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="px-6 py-4 border-t border-gray-800">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={createLink}>Add Link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Curated List Dialog */}
      <Dialog open={showCuratedList} onOpenChange={setShowCuratedList}>
        <DialogContent className="max-w-md bg-gray-900 border-gray-800 flex flex-col max-h-[90vh] p-0">
          <DialogHeader className="px-6 py-4 border-b border-gray-800">
            <DialogTitle className="text-xl font-semibold text-white">Select People</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <div className="space-y-4">
              {isLoadingFriends ? (
                <div className="text-center py-4">
                  <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-teal-400 border-r-transparent"></div>
                  <p className="mt-2 text-sm text-gray-300">Loading friends...</p>
                </div>
              ) : friends.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-gray-300">No friends found</p>
                  <Button
                    variant="outline"
                    className="mt-2"
                    onClick={() => router.push('/friends')}
                  >
                    Add Friends
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {friends.map((friend) => (
                    <div
                      key={friend.id}
                      className="flex items-center justify-between p-2 rounded hover:bg-gray-800"
                    >
                      <div>
                        <p className="text-white">{friend.name}</p>
                        <p className="text-sm text-gray-400">{friend.email}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const isSelected = newLink.curatedUsers?.includes(friend.id);
                          setNewLink(prev => ({
                            ...prev,
                            curatedUsers: isSelected
                              ? prev.curatedUsers?.filter(id => id !== friend.id)
                              : [...(prev.curatedUsers || []), friend.id]
                          }));
                        }}
                      >
                        {newLink.curatedUsers?.includes(friend.id) ? 'Remove' : 'Add'}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="px-6 py-4 border-t border-gray-800">
            <Button variant="outline" onClick={() => setShowCuratedList(false)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
