"use client"

import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from "lucide-react"

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand / About Section */}
          <div className="space-y-4">
            <h3 className="text-white text-lg font-bold">ShareStuff</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Building community through sharing. Make the most of what you own and help others do the same.
            </p>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <span>Trusted by communities worldwide</span>
            </div>
          </div>

          {/* Quick Links Section */}
          <div className="space-y-4">
            <h3 className="text-white text-lg font-semibold">Quick Links</h3>
            <nav className="space-y-2">
              <a href="#" className="text-sm hover:text-white transition-colors block">
                → Browse Items
              </a>
              <a href="#" className="text-sm hover:text-white transition-colors block">
                → My Listings
              </a>
              <a href="#" className="text-sm hover:text-white transition-colors block">
                → Borrowing Requests
              </a>
              <a href="#" className="text-sm hover:text-white transition-colors block">
                → Community Guidelines
              </a>
              <a href="#" className="text-sm hover:text-white transition-colors block">
                → FAQ
              </a>
            </nav>
          </div>

          {/* How It Works Section */}
          <div className="space-y-4">
            <h3 className="text-white text-lg font-semibold">How It Works</h3>
            <div className="space-y-3 text-sm">
              <div className="flex gap-2">
                <span className="text-emerald-500 font-bold flex-shrink-0">1.</span>
                <p className="text-gray-400">List items you want to share</p>
              </div>
              <div className="flex gap-2">
                <span className="text-emerald-500 font-bold flex-shrink-0">2.</span>
                <p className="text-gray-400">Browse community items</p>
              </div>
              <div className="flex gap-2">
                <span className="text-emerald-500 font-bold flex-shrink-0">3.</span>
                <p className="text-gray-400">Request to borrow</p>
              </div>
              <div className="flex gap-2">
                <span className="text-emerald-500 font-bold flex-shrink-0">4.</span>
                <p className="text-gray-400">Enjoy & return safely</p>
              </div>
            </div>
          </div>

          {/* Contact / Social Section */}
          <div className="space-y-4">
            <h3 className="text-white text-lg font-semibold">Contact & Follow</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer">
                <Mail className="w-4 h-4 text-emerald-500" />
                <span>support@sharestuff.com</span>
              </div>
              <div className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer">
                <Phone className="w-4 h-4 text-emerald-500" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer">
                <MapPin className="w-4 h-4 text-emerald-500" />
                <span>New York, NY</span>
              </div>
            </div>
            
            {/* Social Links */}
            <div className="flex gap-3 pt-4">
              <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-emerald-600 transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-emerald-600 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-emerald-600 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-emerald-600 transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-800"></div>

      {/* Bottom Bar */}
      <div className="bg-gray-950 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <p>&copy; {currentYear} ShareStuff. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Terms of Service
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Cookie Settings
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
