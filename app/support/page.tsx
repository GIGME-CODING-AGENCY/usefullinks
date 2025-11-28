"use client"

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Mail, MessageCircle, Book, ExternalLink } from 'lucide-react'

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-2">
            Support & Help
          </h1>
          <p className="text-gray-400">We're here to help you get the most out of UsefulLinks</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-gray-900/60 border-white/10 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Mail className="h-5 w-5 text-green-400" />
                Email Support
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-gray-300">Get help via email from our support team</p>
              <Button 
                className="w-full bg-gradient-to-r from-green-500 to-blue-500"
                onClick={() => window.location.href = 'mailto:support@usefullinks.com'}
              >
                <Mail className="h-4 w-4 mr-2" />
                Email Us
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gray-900/60 border-white/10 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <MessageCircle className="h-5 w-5 text-blue-400" />
                Community
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-gray-300">Join our Telegram community for quick help</p>
              <Button 
                className="w-full bg-gradient-to-r from-blue-500 to-green-500"
                onClick={() => window.open(process.env.NEXT_PUBLIC_DONATE_URL, '_blank')}
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Join Telegram
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-gray-900/60 border-white/10 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Book className="h-5 w-5 text-green-400" />
              Frequently Asked Questions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="border-b border-white/10 pb-3">
                <h3 className="text-white font-semibold mb-2">How do I add a link?</h3>
                <p className="text-gray-300 text-sm">Click the "Add Link" button from the welcome page or navigate to My Links and click the add button.</p>
              </div>
              <div className="border-b border-white/10 pb-3">
                <h3 className="text-white font-semibold mb-2">Can I organize my links?</h3>
                <p className="text-gray-300 text-sm">Yes! Use tags, categories, and collections to organize your links efficiently.</p>
              </div>
              <div className="border-b border-white/10 pb-3">
                <h3 className="text-white font-semibold mb-2">How do I share links with specific people?</h3>
                <p className="text-gray-300 text-sm">When adding a link, select "Curated" visibility and choose specific users to share with.</p>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-2">Is my data secure?</h3>
                <p className="text-gray-300 text-sm">Yes! We use industry-standard encryption and security practices to protect your data.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
