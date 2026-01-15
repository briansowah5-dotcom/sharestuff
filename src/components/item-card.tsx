"use client"
import { useState, useRef, useEffect } from "react"
import { MapPin, MoreHorizontal, Pencil, Trash2, HandHelping } from "lucide-react"
import { EditItemDialog } from "../components/edit-item-dialog"
import { ConfirmDialog } from "../components/comfirm-dialog"
import { deleteItem, createBorrowRequest, hasPendingRequest } from "../lib/storage"
import { getRegisteredUsers } from "../lib/auth"
import { useToast } from "../components/toast-context"
import type { Item, User } from "../lib/types"

interface ItemCardProps {
  item: Item
  currentUser: User
  onRefresh: () => void
}

const conditionColors = {
  New: "bg-emerald-100 text-emerald-700",
  Good: "bg-blue-100 text-blue-700",
  Fair: "bg-amber-100 text-amber-700",
}

const statusColors = {
  available: "bg-emerald-100 text-emerald-700",
  requested: "bg-amber-100 text-amber-700",
  borrowed: "bg-rose-100 text-rose-700",
  returned: "bg-blue-100 text-blue-700",
}

export function ItemCard({ item, currentUser, onRefresh }: ItemCardProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [borrowConfirmOpen, setBorrowConfirmOpen] = useState(false)
  const [imageError, setImageError] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const { showToast } = useToast()
  const isOwner = item.ownerId === currentUser.id
  const users = getRegisteredUsers()
  const owner = users.find((u) => u.id === item.ownerId)
  const alreadyRequested = hasPendingRequest(item.id, currentUser.id)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const confirmDelete = () => {
    deleteItem(item.id)
    showToast("Item deleted successfully", "success")
    onRefresh()
  }

  const handleDelete = () => {
    setMenuOpen(false)
    setDeleteConfirmOpen(true)
  }

  const handleBorrowRequest = () => {
    if (isOwner) {
      showToast("You cannot borrow your own item.", "error")
      return
    }

    if (item.status === "borrowed") {
      showToast("Item already borrowed.", "error")
      return
    }

    if (alreadyRequested) {
      showToast("You have already requested this item.", "error")
      return
    }

    setBorrowConfirmOpen(true)
  }

  const confirmBorrow = () => {
    createBorrowRequest(item.id, currentUser.id)
    showToast(`Request sent to ${owner?.name || "owner"}!`, "success")
    onRefresh()
  }
  const getBorrowButtonState = () => {
    if (isOwner) return { disabled: true, label: "Your Item" }
    if (item.status === "borrowed") return { disabled: true, label: "Borrowed" }
    if (alreadyRequested) return { disabled: true, label: "Requested" }
    return { disabled: false, label: "Borrow" }
  }
  const borrowState = getBorrowButtonState()

  const fallbackImage = `/placeholder.svg?height=300&width=400&query=${encodeURIComponent(item.name + " " + item.category)}`

  return (
    <>
      <div className="group overflow-hidden rounded-xl border border-gray-200 bg-white hover:shadow-lg transition-all duration-300">
        <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
          <img
            src={imageError ? fallbackImage || "/placeholder.svg" : item.image || fallbackImage}
            alt={item.name}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImageError(true)}
          />
          <div className="absolute top-3 left-3 flex gap-2">
            <span className={`px-2 py-1 text-xs font-medium rounded-md ${statusColors[item.status]}`}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </span>
          </div>
          {isOwner && (
            <div className="absolute top-3 right-3" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/80 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
              >
                <MoreHorizontal className="w-4 h-4 text-gray-700" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden z-10">
                  <button
                    onClick={() => {
                      setEditOpen(true)
                      setMenuOpen(false)
                    }}
                    className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 hover:bg-gray-50 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-gray-900 line-clamp-1">{item.name}</h3>
            <span className={`px-2 py-0.5 text-xs font-medium rounded border ${conditionColors[item.condition]}`}>
              {item.condition}
            </span>
          </div>
          <p className="text-sm text-gray-500 line-clamp-2 mb-3">{item.description}</p>
          <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
            <MapPin className="w-3 h-3" />
            <span>{item.location}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">by {isOwner ? "You" : owner?.name || "Unknown"}</span>
            {!isOwner && (
              <button
                onClick={handleBorrowRequest}
                disabled={borrowState.disabled}
                className={`h-8 px-3 text-sm font-medium rounded-lg flex items-center gap-1 transition-colors ${
                  borrowState.disabled
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-teal-600 text-white hover:bg-teal-700"
                }`}
              >
                <HandHelping className="w-4 h-4" />
                {borrowState.label}
              </button>
            )}
          </div>
        </div>
      </div>
      <EditItemDialog item={item} open={editOpen} onOpenChange={setEditOpen} onItemUpdated={onRefresh} />
      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete Item"
        message="Are you sure you want to delete this item? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={confirmDelete}
      />
      <ConfirmDialog
        open={borrowConfirmOpen}
        onOpenChange={setBorrowConfirmOpen}
        title="Borrow Item"
        message={`Do you want to borrow "${item.name}" from ${owner?.name || "the owner"}?`}
        confirmLabel="Yes, Borrow"
        cancelLabel="Cancel"
        variant="warning"
        onConfirm={confirmBorrow}
      />
    </>
  )
}
