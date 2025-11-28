"use client"

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, Filter, X, Calendar, Star, User } from 'lucide-react'

interface SearchFilters {
  query: string
  category: string
  dateRange: string
  minRating: number
  author: string
}

interface AdvancedSearchProps {
  onSearch: (filters: SearchFilters) => void
  categories: string[]
}

export default function AdvancedSearch({ onSearch, categories }: AdvancedSearchProps) {
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: '',
    dateRange: '',
    minRating: 0,
    author: ''
  })

  const handleSearch = () => {
    onSearch(filters)
  }

  const clearFilters = () => {
    const cleared = {
      query: '',
      category: '',
      dateRange: '',
      minRating: 0,
      author: ''
    }
    setFilters(cleared)
    onSearch(cleared)
  }

  const activeFiltersCount = Object.values(filters).filter(v => v && v !== 0).length - (filters.query ? 1 : 0)

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <Input
            placeholder="Search links, descriptions, or tags..."
            className="pl-10 bg-gray-900/80 border-white/10 text-white"
            value={filters.query}
            onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="bg-gray-800/50 border-white/10 hover:bg-gray-800"
        >
          <Filter className="h-4 w-4 mr-2" />
          Filters
          {activeFiltersCount > 0 && (
            <Badge className="ml-2 bg-green-500 text-white">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>
        <Button onClick={handleSearch} className="bg-gradient-to-r from-green-500 to-blue-500">
          Search
        </Button>
      </div>

      {showFilters && (
        <Card className="p-4 bg-gray-900/60 border-white/10 backdrop-blur-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-white mb-2 block">Category</label>
              <select
                className="w-full p-2 bg-gray-800/50 border border-white/10 rounded-lg text-white"
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-white mb-2 block">Date Range</label>
              <select
                className="w-full p-2 bg-gray-800/50 border border-white/10 rounded-lg text-white"
                value={filters.dateRange}
                onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
              >
                <option value="">Any Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-white mb-2 block">Min Rating</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map(rating => (
                  <button
                    key={rating}
                    onClick={() => setFilters(prev => ({ ...prev, minRating: rating === prev.minRating ? 0 : rating }))}
                    className={`p-1 ${rating <= filters.minRating ? 'text-yellow-400' : 'text-gray-400'}`}
                  >
                    <Star className={`h-4 w-4 ${rating <= filters.minRating ? 'fill-current' : ''}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-white mb-2 block">Author</label>
              <Input
                placeholder="Username or email"
                className="bg-gray-800/50 border-white/10 text-white"
                value={filters.author}
                onChange={(e) => setFilters(prev => ({ ...prev, author: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/10">
            <Button variant="ghost" onClick={clearFilters} className="text-gray-400 hover:text-white">
              <X className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
            <div className="text-sm text-gray-400">
              {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} active
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}