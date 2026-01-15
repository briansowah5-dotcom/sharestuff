"use client"

import { useState, useEffect } from "react"
import { ItemCard } from "../components/item-card"
import { getItems } from "../lib/storage"
import type { Item, User } from "../lib/types"
import { Package, UserIcon, Plus } from "lucide-react"

interface ItemGridProps {
  currentUser: User
  searchQuery: string
  categoryFilter: string
  conditionFilter: string
  onRefresh: () => void
}

export function ItemGrid({ currentUser, searchQuery, categoryFilter, conditionFilter, onRefresh }: ItemGridProps) {
  const [items, setItems] = useState<Item[]>([])
  const [allUserItems, setAllUserItems] = useState<Item[]>([])

  useEffect(() => {
    const allItems = getItems()

    /* eslint-disable */
    setAllUserItems(allItems.filter((item) => item.ownerId === currentUser.id))
    /* eslint-enable */

    let filtered = allItems

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.location.toLowerCase().includes(query),
      )
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter((item) => item.category === categoryFilter)
    }

    if (conditionFilter !== "all") {
      filtered = filtered.filter((item) => item.condition === conditionFilter)
    }

    setItems(filtered)
  }, [searchQuery, categoryFilter, conditionFilter, currentUser.id])

  useEffect(() => {
    const handleRefresh = () => {
      const allItems = getItems()
      setAllUserItems(allItems.filter((item) => item.ownerId === currentUser.id))
      setItems(allItems)
    }
    window.addEventListener("items-updated", handleRefresh)
    return () => window.removeEventListener("items-updated", handleRefresh)
  }, [currentUser.id])

  const communityItems = items.filter((item) => item.ownerId !== currentUser.id)

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="lg:w-80 xl:w-96 flex-shrink-0">
        <div className="sticky top-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
              <UserIcon className="w-4 h-4 text-emerald-600" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">My Posted Items</h2>
            <span className="ml-auto text-sm text-muted-foreground">
              {allUserItems.length} item{allUserItems.length !== 1 ? "s" : ""}
            </span>
          </div>

          {allUserItems.length > 0 ? (
            <div className="space-y-4">
              {allUserItems.map((item) => (
                <ItemCard key={item.id} item={item} currentUser={currentUser} onRefresh={onRefresh} />
              ))}
            </div>
          ) : (
            <div className="bg-muted/50 border border-dashed border-border rounded-lg p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3">
                <Plus className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-sm font-medium text-foreground mb-1">No items posted yet</h3>
              <p className="text-xs text-muted-foreground">
                Share items with your community by clicking "Add Item" above.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Community Items Section - Right Side */}
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <Package className="w-4 h-4 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">Community Items</h2>
          <span className="ml-auto text-sm text-muted-foreground">
            {communityItems.length} item{communityItems.length !== 1 ? "s" : ""}
          </span>
        </div>

        {communityItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {communityItems.map((item) => (
              <ItemCard key={item.id} item={item} currentUser={currentUser} onRefresh={onRefresh} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Package className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">No community items found</h3>
            <p className="text-muted-foreground max-w-sm">
              Try adjusting your search or filters to find items from other users.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
