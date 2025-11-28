"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/app/auth-context";
import AuthGuard from "@/components/AuthGuard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Pencil, Trash2, Link2 } from "lucide-react";

interface UsefulItem {
  _id: string;
  title: string;
  url: string;
  description?: string;
  category?: string;
  thumbnail?: string;
  likes: number;
  comments: any[];
  ratings?: { userId: string; rating: number }[];
  averageRating?: number;
  createdAt: string;
}

export default function MyLinksPage() {
  const { user } = useAuth();
  const [links, setLinks] = useState<UsefulItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingLink, setEditingLink] = useState<UsefulItem | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [linkToDelete, setLinkToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    url: "",
    description: "",
    category: "",
  });

  useEffect(() => {
    if (user) {
      fetchUserLinks();
    }
  }, [user]);

  const fetchUserLinks = async () => {
    try {
      const response = await fetch("/api/useful/my-links");
      if (!response.ok) throw new Error("Failed to fetch links");
      const data = await response.json();
      setLinks(data);
    } catch (error) {
      toast.error("Failed to load your links");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (link: UsefulItem) => {
    setEditingLink(link);
    setFormData({
      title: link.title,
      url: link.url,
      description: link.description || "",
      category: link.category || "",
    });
    setEditDialogOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setLinkToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!linkToDelete) return;

    try {
      const response = await fetch(`/api/useful/${linkToDelete}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete link");
      
      setLinks(links.filter(link => link._id !== linkToDelete));
      toast.success("Link deleted successfully");
    } catch (error) {
      toast.error("Failed to delete link");
    } finally {
      setDeleteDialogOpen(false);
      setLinkToDelete(null);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink) return;

    try {
      const response = await fetch(`/api/useful/${editingLink._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to update link");

      const updatedLink = await response.json();
      setLinks(links.map(link => 
        link._id === editingLink._id ? { ...link, ...updatedLink } : link
      ));
      
      setEditDialogOpen(false);
      toast.success("Link updated successfully");
    } catch (error) {
      toast.error("Failed to update link");
    }
  };

  if (loading) {
    return null;
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-4 py-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-green-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '3s'}}></div>
      </div>
      <div className="relative max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-4">
            My Links
          </h1>
          <p className="text-gray-400 text-lg">
            Manage and organize your curated links
          </p>
        </div>
      
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {links.map((link) => (
            <Card key={link._id} className="group relative p-6 bg-gray-900/60 border-white/10 rounded-2xl backdrop-blur-xl hover:bg-gray-900/80 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-green-500/10">
              <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-blue-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-xl text-white mb-3 group-hover:bg-gradient-to-r group-hover:from-green-400 group-hover:to-blue-400 group-hover:bg-clip-text group-hover:text-transparent transition-all">
                      {link.title}
                    </h3>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-400 hover:text-green-300 text-sm flex items-center gap-2 font-medium transition-colors"
                    >
                      <Link2 className="h-4 w-4" />
                      Visit Link
                    </a>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(link)}
                      className="hover:bg-green-500/20 hover:text-green-400"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteClick(link._id)}
                      className="hover:bg-red-500/20 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </div>
                </div>
                
                {link.description && (
                  <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                    {link.description}
                  </p>
                )}
                
                <div className="flex items-center gap-6 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    {link.likes} likes
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    {link.comments.length} comments
                  </span>
                  {link.averageRating && (
                    <span className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                      {link.averageRating.toFixed(1)} ★
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl bg-gray-900/95 border-white/10 backdrop-blur-xl">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-blue-500/5 rounded-2xl"></div>
          <div className="relative">
            <DialogHeader className="pb-6">
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                Edit Link
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdate} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-white font-medium">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="bg-gray-800/50 border-white/10 text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="url" className="text-white font-medium">URL</Label>
                <Input
                  id="url"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="bg-gray-800/50 border-white/10 text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description" className="text-white font-medium">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-gray-800/50 border-white/10 text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20 min-h-[100px]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category" className="text-white font-medium">Category</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="bg-gray-800/50 border-white/10 text-white placeholder-gray-400 focus:border-green-400/50 focus:ring-2 focus:ring-green-400/20"
                />
              </div>
              <DialogFooter className="pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                  className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white"
                >
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-gray-900/95 border-white/10 backdrop-blur-xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Link</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete this link? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </div>
    </AuthGuard>
  );
}
