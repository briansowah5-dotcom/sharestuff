"use client"

import { useState, useEffect } from "react"
import { Header } from "./components/header"
import { ItemGrid } from "./components/item-grid"
import { AddItemDialog } from "./components/add-item-dialog"
import { RequestsPanel } from "./components/requests-panel"
import { SearchFilter } from "./components/search-filter"
import { ToastProvider, useToast } from "./components/toast-context"
import { AuthProvider, useAuth } from "./components/auth-context"
import { AuthPage } from "./components/auth-page"
import { ProfileModal } from "./components/profile-modal"
import { Footer } from "./components/footer"
import { initializeData } from "./lib/storage"

function AppContent() {
  const { user, isLoading, logout, updateProfile } = useAuth()
  const { showToast } = useToast()
  const [refreshKey, setRefreshKey] = useState(0)
  const [showRequests, setShowRequests] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [conditionFilter, setConditionFilter] = useState("all")

  useEffect(() => {
    initializeData()
  }, [])

  const refresh = () => setRefreshKey((prev) => prev + 1)

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  // Show auth page if not logged in
  if (!user) {
    return <AuthPage onAuthSuccess={refresh} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        currentUser={user}
        onShowRequests={() => setShowRequests(true)}
        onLogout={logout}
        onShowProfile={() => setShowProfile(true)}
      />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="flex flex-col lg:flex-row gap-6 mb-8">
          <div className="flex-1">
            <SearchFilter
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              conditionFilter={conditionFilter}
              onConditionChange={setConditionFilter}
            />
          </div>
          <div className="flex gap-3">
            <AddItemDialog currentUser={user} onItemAdded={refresh} />
          </div>
        </div>
        <ItemGrid
          key={refreshKey}
          currentUser={user}
          searchQuery={searchQuery}
          categoryFilter={categoryFilter}
          conditionFilter={conditionFilter}
          onRefresh={refresh}
        />
      </main>
      <RequestsPanel open={showRequests} onOpenChange={setShowRequests} currentUser={user} onRefresh={refresh} />

      {showProfile && (
        <ProfileModal
          user={user}
          onClose={() => setShowProfile(false)}
          onUpdate={updateProfile}
          onSuccess={(message) => showToast(message, "success")}
        />
      )}
      <Footer />
    </div>
  )
}

export default function Home() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  )
}
