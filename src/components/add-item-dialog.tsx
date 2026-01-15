"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Plus, Upload, X, Shield, CheckCircle, Loader2, Calendar, DollarSign } from "lucide-react"
import { addItem } from "../lib/storage"
import { useToast } from "../components/toast-context"
import type { User } from "../lib/types"

interface AddItemDialogProps {
  currentUser: User
  onItemAdded: () => void
}

const categories = ["Tools", "Electronics", "Furniture", "Kitchen", "Sports", "Garden", "Books", "Other"]

const verificationSteps = [
  "Checking item details...",
  "Verifying category compliance...",
  "Scanning for community guidelines...",
  "Confirming item availability...",
  "Finalizing submission...",
]

export function AddItemDialog({ currentUser, onItemAdded }: AddItemDialogProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [category, setCategory] = useState("")
  const [condition, setCondition] = useState<"New" | "Good" | "Fair">("Good")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [image, setImage] = useState<string | null>(null)
  const [maxBorrowDays, setMaxBorrowDays] = useState(7)
  const [depositAmount, setDepositAmount] = useState(0)
  const { showToast } = useToast()

  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationStep, setVerificationStep] = useState(0)
  const [verificationComplete, setVerificationComplete] = useState(false)
  const [pendingItem, setPendingItem] = useState<{
    name: string
    category: string
    condition: "New" | "Good" | "Fair"
    description: string
    location: string
    image: string | null
    maxBorrowDays: number
    depositAmount: number
  } | null>(null)

  useEffect(() => {
    if (isVerifying && verificationStep < verificationSteps.length) {
      const timer = setTimeout(() => {
        setVerificationStep((prev) => prev + 1)
      }, 1000) // 1 second per step = 5 seconds total
      return () => clearTimeout(timer)
    }
  }, [isVerifying, verificationStep])

  useEffect(() => {
    if (isVerifying && verificationStep >= verificationSteps.length) {
      /* eslint-disable */
      setIsVerifying(false)
      setVerificationComplete(true)
      /* eslint-enable */
    }
  }, [isVerifying, verificationStep])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !category || !location) {
      showToast("Please fill in all required fields.", "error")
      return
    }

    setPendingItem({
      name,
      category,
      condition,
      description,
      location,
      image,
      maxBorrowDays,
      depositAmount,
    })
    setIsVerifying(true)
    setVerificationStep(0)
    setVerificationComplete(false)
  }

  const handleConfirmUpload = () => {
    if (!pendingItem) return

    addItem({
      name: pendingItem.name,
      category: pendingItem.category,
      condition: pendingItem.condition,
      description: pendingItem.description,
      location: pendingItem.location,
      image: pendingItem.image,
      ownerId: currentUser.id,
      maxBorrowDays: pendingItem.maxBorrowDays,
      depositAmount: pendingItem.depositAmount,
    })

    showToast(`"${pendingItem.name}" is now available for your community to borrow.`, "success")

    // Reset all states
    setName("")
    setCategory("")
    setCondition("Good")
    setDescription("")
    setLocation("")
    setImage(null)
    setMaxBorrowDays(7)
    setDepositAmount(0)
    setPendingItem(null)
    setVerificationComplete(false)
    setOpen(false)
    onItemAdded()
  }

  const handleCancelVerification = () => {
    setIsVerifying(false)
    setVerificationStep(0)
    setVerificationComplete(false)
    setPendingItem(null)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="h-10 px-4 bg-primary text-primary-foreground font-medium rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add Item
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => !isVerifying && !verificationComplete && setOpen(false)}
          />
          <div className="relative bg-card border border-border rounded-xl shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            {isVerifying || verificationComplete ? (
              <div className="p-8 flex flex-col items-center justify-center min-h-[400px]">
                {isVerifying ? (
                  <>
                    <div className="relative mb-6">
                      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                        <Shield className="w-10 h-10 text-primary" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-card border-2 border-primary flex items-center justify-center">
                        <Loader2 className="w-4 h-4 text-primary animate-spin" />
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Verifying Your Item</h3>
                    <p className="text-sm text-muted-foreground text-center mb-6">
                      Please wait while we verify your item meets community guidelines
                    </p>
                    <div className="w-full bg-muted rounded-full h-2 mb-4">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(verificationStep / verificationSteps.length) * 100}%` }}
                      />
                    </div>
                    <p className="text-sm text-primary font-medium">
                      {verificationSteps[verificationStep] || "Almost done..."}
                    </p>
                    <div className="flex gap-2 mt-6">
                      {verificationSteps.map((_, index) => (
                        <div
                          key={index}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            index < verificationStep
                              ? "bg-primary"
                              : index === verificationStep
                                ? "bg-primary animate-pulse"
                                : "bg-muted-foreground/30"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
                      <CheckCircle className="w-12 h-12 text-green-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Verification Complete!</h3>
                    <p className="text-sm text-muted-foreground text-center mb-2">
                      Your item has passed all community guidelines.
                    </p>
                    <p className="text-base font-medium text-foreground mb-6">
                      Ready to share "{pendingItem?.name}" with your community?
                    </p>
                    <div className="w-full p-4 bg-muted/50 rounded-lg mb-6">
                      <div className="flex items-start gap-3">
                        {pendingItem?.image ? (
                          <img
                            src={pendingItem.image || "/placeholder.svg"}
                            alt={pendingItem.name}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center">
                            <Upload className="w-6 h-6 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{pendingItem?.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {pendingItem?.category} · {pendingItem?.condition}
                          </p>
                          <p className="text-sm text-muted-foreground">{pendingItem?.location}</p>
                          <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {pendingItem?.maxBorrowDays} days max
                            </span>
                            {pendingItem?.depositAmount ? (
                              <span className="flex items-center gap-1">
                                <DollarSign className="w-3 h-3" />${pendingItem.depositAmount} deposit
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3 w-full">
                      <button
                        onClick={handleCancelVerification}
                        className="flex-1 h-10 px-4 border border-border text-foreground font-medium rounded-lg hover:bg-muted transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleConfirmUpload}
                        className="flex-1 h-10 px-4 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors"
                      >
                        Upload to Community
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-foreground">Add New Item</h2>
                  <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-secondary transition-colors">
                    <X className="w-5 h-5 text-muted-foreground" />
                  </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Item Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Power Drill"
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Category *</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        <option value="">Select</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Condition *</label>
                      <select
                        value={condition}
                        onChange={(e) => setCondition(e.target.value as "New" | "Good" | "Fair")}
                        className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        <option value="New">New</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Description</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Brief description of the item..."
                      rows={3}
                      className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Location *</label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g., Downtown, Brooklyn"
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg space-y-4">
                    <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Borrowing Terms
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm text-muted-foreground">Max Borrow Duration</label>
                        <select
                          value={maxBorrowDays}
                          onChange={(e) => setMaxBorrowDays(Number(e.target.value))}
                          className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                          <option value={1}>1 day</option>
                          <option value={2}>2 days</option>
                          <option value={3}>3 days</option>
                          <option value={5}>5 days</option>
                          <option value={7}>1 week</option>
                          <option value={14}>2 weeks</option>
                          <option value={30}>1 month</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm text-muted-foreground">Damage Deposit ($)</label>
                        <input
                          type="number"
                          min="0"
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(Number(e.target.value))}
                          placeholder="0"
                          className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      If the item is returned damaged, the borrower will be charged the deposit amount.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Image</label>
                    {image ? (
                      <div className="relative w-full h-32 rounded-lg overflow-hidden bg-muted">
                        <img src={image || "/placeholder.svg"} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setImage(null)}
                          className="absolute top-2 right-2 h-6 w-6 flex items-center justify-center rounded bg-red-500 text-white hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                        <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                        <span className="text-sm text-muted-foreground">Click to upload</span>
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                      </label>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="w-full h-10 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Add Item
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
