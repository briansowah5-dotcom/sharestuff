"use client"

import { useState } from "react"
import { Package, Recycle, LogOut } from "lucide-react"
import { getPendingRequestsCount } from "../lib/storage"
import type { User } from "../lib/types"

interface HeaderProps {
  currentUser: User
  onShowRequests: () => void
  onLogout: () => void
  onShowProfile: () => void
}

export function Header({ currentUser, onShowRequests, onLogout, onShowProfile }: HeaderProps) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const pendingCount = getPendingRequestsCount(currentUser.id)

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true)
  }

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false)
    onLogout()
  }

  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
              <Recycle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">ShareStuff</h1>
              <p className="text-xs text-gray-500">Community Item Exchange</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={onShowRequests} className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <Package className="w-5 h-5 text-gray-700" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs font-medium bg-emerald-600 text-white rounded-full">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              onClick={onShowProfile}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              title="Edit profile"
            >
              <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center">
                <span className="text-sm font-medium text-emerald-700">{currentUser.name.charAt(0).toUpperCase()}</span>
              </div>
              <span className="text-sm font-medium text-gray-900 hidden sm:inline">{currentUser.name}</span>
            </button>
            <button
              onClick={handleLogoutClick}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
              title="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full mx-4">
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Sign Out?</h2>
              <p className="text-gray-600 text-sm mb-6">Are you sure you want to sign out from ShareStuff?</p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmLogout}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors font-medium"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
