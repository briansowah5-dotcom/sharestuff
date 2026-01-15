"use client"

import { Check, X, RotateCcw, CheckCircle, Clock, AlertTriangle, Calendar } from "lucide-react"
import { useState } from "react"
import {
  getBorrowRequests,
  getItems,
  approveBorrowRequest,
  rejectBorrowRequest,
  markAsReturned,
  confirmReturn,
} from "../lib/storage"
import { getRegisteredUsers } from "../lib/auth"
import { useToast } from "../components/toast-context"
import { ConfirmDialog } from "../components/comfirm-dialog"
import { timeAgo, timeUntil, formatDate } from "../lib/date-utils"
import type { User } from "../lib/types"

interface RequestsPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentUser: User
  onRefresh: () => void
}

export function RequestsPanel({ open, onOpenChange, currentUser, onRefresh }: RequestsPanelProps) {
  const { showToast } = useToast()
  const [activeTab, setActiveTab] = useState<"incoming" | "outgoing">("incoming")
  const [returnConfirmOpen, setReturnConfirmOpen] = useState(false)
  const [confirmReturnOpen, setConfirmReturnOpen] = useState(false)
  const [damageConfirmOpen, setDamageConfirmOpen] = useState(false)
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null)

  const requests = getBorrowRequests()
  const items = getItems()
  const users = getRegisteredUsers()

  const incomingRequests = requests.filter((req) => {
    const item = items.find((i) => i.id === req.itemId)
    return item?.ownerId === currentUser.id
  })

  const outgoingRequests = requests.filter((req) => req.borrowerId === currentUser.id)

  const getItemName = (itemId: string) => items.find((i) => i.id === itemId)?.name || "Unknown"
  const getItem = (itemId: string) => items.find((i) => i.id === itemId)
  const getUserName = (userId: string) => users.find((u) => u.id === userId)?.name || "Unknown"

  // ... existing handlers ...

  const handleApprove = (requestId: string) => {
    approveBorrowRequest(requestId)
    showToast("✨ Great! Request approved and borrower notified.", "success")
    onRefresh()
  }

  const handleReject = (requestId: string) => {
    rejectBorrowRequest(requestId)
    showToast("Request declined and borrower has been informed.", "info")
    onRefresh()
  }

  const handleMarkReturnedClick = (requestId: string) => {
    setSelectedRequestId(requestId)
    setReturnConfirmOpen(true)
  }

  const handleMarkReturned = () => {
    if (selectedRequestId) {
      markAsReturned(selectedRequestId)
      showToast("📦 Item marked as returned! Awaiting owner confirmation.", "success")
      onRefresh()
    }
  }

  const handleConfirmReturnClick = (requestId: string) => {
    setSelectedRequestId(requestId)
    setConfirmReturnOpen(true)
  }

  const handleConfirmReturn = () => {
    if (selectedRequestId) {
      confirmReturn(selectedRequestId, "good")
      showToast("🎉 Return confirmed! Your item is back and ready to share.", "success")
      onRefresh()
    }
  }

  const handleDamageReturnClick = (requestId: string) => {
    setSelectedRequestId(requestId)
    setDamageConfirmOpen(true)
  }

  const handleConfirmDamaged = () => {
    if (selectedRequestId) {
      confirmReturn(selectedRequestId, "damaged")
      const request = requests.find((r) => r.id === selectedRequestId)
      const item = request ? getItem(request.itemId) : null
      showToast(`⚠️ Return processed with damage noted. $${item?.depositAmount || 0} deposit has been retained.`, "error")
      onRefresh()
    }
  }

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-amber-100 text-amber-700",
      approved: "bg-emerald-100 text-emerald-700",
      rejected: "bg-rose-100 text-rose-700",
      returned: "bg-blue-100 text-blue-700",
      completed: "bg-gray-100 text-gray-600",
    }
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-md ${colors[status] || ""}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false
    return new Date(dueDate) < new Date()
  }

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end">
        <div className="absolute inset-0 bg-black/50" onClick={() => onOpenChange(false)} />
        <div className="relative w-full sm:max-w-md bg-white border-l border-gray-200 shadow-xl flex flex-col h-full">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Borrow Requests</h2>
            <button onClick={() => onOpenChange(false)} className="p-1 rounded hover:bg-gray-100 transition-colors">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          <div className="px-6 pt-4">
            <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-lg">
              <button
                onClick={() => setActiveTab("incoming")}
                className={`py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === "incoming" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Incoming ({incomingRequests.length})
              </button>
              <button
                onClick={() => setActiveTab("outgoing")}
                className={`py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === "outgoing" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                My Requests ({outgoingRequests.length})
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === "incoming" ? (
              <div className="space-y-3">
                {incomingRequests.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">No incoming requests</p>
                ) : (
                  incomingRequests.map((request) => {
                    const item = getItem(request.itemId)
                    return (
                      <div key={request.id} className="p-4 rounded-lg border border-gray-200 bg-white">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium text-gray-900">{getItemName(request.itemId)}</p>
                            <p className="text-sm text-gray-500">Requested by {getUserName(request.borrowerId)}</p>
                          </div>
                          {statusBadge(request.status)}
                        </div>

                        <div className="space-y-1 mb-3 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Requested {timeAgo(request.createdAt)}
                          </div>
                          {request.borrowedAt && (
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Borrowed {timeAgo(request.borrowedAt)}
                            </div>
                          )}
                          {request.returnDueDate && request.status === "approved" && (
                            <div
                              className={`flex items-center gap-1 ${isOverdue(request.returnDueDate) ? "text-red-600 font-medium" : ""}`}
                            >
                              <AlertTriangle className="w-3 h-3" />
                              {isOverdue(request.returnDueDate) ? (
                                <span>{timeUntil(request.returnDueDate)}</span>
                              ) : (
                                <span>
                                  Due: {formatDate(request.returnDueDate)} ({timeUntil(request.returnDueDate)})
                                </span>
                              )}
                            </div>
                          )}
                          {request.returnedAt && (
                            <div className="flex items-center gap-1 text-green-600">
                              <CheckCircle className="w-3 h-3" />
                              Returned {timeAgo(request.returnedAt)}
                            </div>
                          )}
                        </div>

                        {request.status === "pending" && (
                          <div className="flex gap-2 mt-3">
                            <button
                              onClick={() => handleApprove(request.id)}
                              className="flex-1 h-8 bg-teal-600 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-1 hover:bg-teal-700 transition-colors"
                            >
                              <Check className="w-4 h-4" />
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(request.id)}
                              className="flex-1 h-8 border border-gray-300 bg-white text-gray-700 text-sm font-medium rounded-lg flex items-center justify-center gap-1 hover:bg-gray-50 transition-colors"
                            >
                              <X className="w-4 h-4" />
                              Reject
                            </button>
                          </div>
                        )}
                        {request.status === "returned" && (
                          <div className="flex gap-2 mt-3">
                            <button
                              onClick={() => handleConfirmReturnClick(request.id)}
                              className="flex-1 h-8 bg-teal-600 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-1 hover:bg-teal-700 transition-colors"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Good Condition
                            </button>
                            {item?.depositAmount && item.depositAmount > 0 && (
                              <button
                                onClick={() => handleDamageReturnClick(request.id)}
                                className="flex-1 h-8 bg-red-600 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-1 hover:bg-red-700 transition-colors"
                              >
                                <AlertTriangle className="w-4 h-4" />
                                Damaged
                              </button>
                            )}
                          </div>
                        )}
                        {request.status === "completed" && request.depositCharged && (
                          <div className="mt-3 p-2 bg-red-50 rounded-lg text-xs text-red-700 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Deposit of ${item?.depositAmount} was charged for damage
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {outgoingRequests.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">You haven't requested any items</p>
                ) : (
                  outgoingRequests.map((request) => {
                    const item = items.find((i) => i.id === request.itemId)
                    return (
                      <div key={request.id} className="p-4 rounded-lg border border-gray-200 bg-white">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium text-gray-900">{getItemName(request.itemId)}</p>
                            <p className="text-sm text-gray-500">Owner: {getUserName(item?.ownerId || "")}</p>
                          </div>
                          {statusBadge(request.status)}
                        </div>

                        <div className="space-y-1 mb-3 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Requested {timeAgo(request.createdAt)}
                          </div>
                          {request.borrowedAt && (
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Borrowed {timeAgo(request.borrowedAt)}
                            </div>
                          )}
                          {request.returnDueDate && request.status === "approved" && (
                            <div
                              className={`flex items-center gap-1 p-2 rounded-lg ${isOverdue(request.returnDueDate) ? "bg-red-50 text-red-700 font-medium" : "bg-amber-50 text-amber-700"}`}
                            >
                              <AlertTriangle className="w-3 h-3" />
                              {isOverdue(request.returnDueDate) ? (
                                <span>OVERDUE: Please return this item immediately!</span>
                              ) : (
                                <span>
                                  Return by {formatDate(request.returnDueDate)} ({timeUntil(request.returnDueDate)})
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {request.status === "approved" && (
                          <button
                            onClick={() => handleMarkReturnedClick(request.id)}
                            className="w-full h-8 mt-3 border border-gray-300 bg-white text-gray-700 text-sm font-medium rounded-lg flex items-center justify-center gap-1 hover:bg-gray-50 transition-colors"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Mark as Returned
                          </button>
                        )}
                        {request.status === "completed" && request.depositCharged && (
                          <div className="mt-3 p-2 bg-red-50 rounded-lg text-xs text-red-700 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            You were charged ${item?.depositAmount} for returning damaged
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={returnConfirmOpen}
        onOpenChange={setReturnConfirmOpen}
        title="Mark as Returned"
        message="Are you sure you want to mark this item as returned? The owner will need to confirm the return."
        confirmLabel="Yes, Mark Returned"
        cancelLabel="Cancel"
        variant="warning"
        onConfirm={handleMarkReturned}
      />
      <ConfirmDialog
        open={confirmReturnOpen}
        onOpenChange={setConfirmReturnOpen}
        title="Confirm Return - Good Condition"
        message="Confirm that the item has been returned in good condition. The item will become available again."
        confirmLabel="Yes, Confirm"
        cancelLabel="Cancel"
        variant="warning"
        onConfirm={handleConfirmReturn}
      />
      <ConfirmDialog
        open={damageConfirmOpen}
        onOpenChange={setDamageConfirmOpen}
        title="Report Damaged Return"
        message="Are you sure the item was returned damaged? The borrower will be charged the deposit amount."
        confirmLabel="Yes, Charge Deposit"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmDamaged}
      />
    </>
  )
}
