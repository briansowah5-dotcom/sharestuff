import type { Item, BorrowRequest } from "./types"

const KEYS = {
  ITEMS: "sharestuff_items",
  REQUESTS: "sharestuff_requests",
}

// Generate unique ID
const generateId = () => Math.random().toString(36).substring(2) + Date.now().toString(36)

// Date utility functions
export const timeAgo = (dateString: string): string => {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  
  if (seconds < 60) return "just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return date.toLocaleDateString()
}

const SAMPLE_ITEMS: Item[] = [
  {
    id: "item_1",
    name: "Cordless Drill Set",
    category: "Tools",
    condition: "Good",
    description:
      "DeWalt 20V cordless drill with two batteries and charger. Includes drill bits. Perfect for home projects.",
    image: "/drill.jpg",
    location: "Brooklynssss, NY",
    ownerId: "user_sarah",
    status: "available",
    createdAt: "2025-12-10T10:00:00.000Z",
    updatedAt: "2025-12-10T10:00:00.000Z",
    maxBorrowDays: 7,
    depositAmount: 50,
  },
  {
    id: "item_2",
    name: "Camping Tentsss (4-Person)",
    category: "Outdoor",
    condition: "Good",
    description: "Waterproof 4-person tent with rainfly. Easy setup, perfect for weekend camping trips.",
    image: "/public/out-door-tents.jpg",
    location: "Brooklyn, NY",
    ownerId: "user_sarah",
    status: "available",
    createdAt: "2025-12-12T14:30:00.000Z",
    updatedAt: "2025-12-12T14:30:00.000Z",
    maxBorrowDays: 14,
    depositAmount: 100,
  },
  {
    id: "item_3",
    name: "Stand Mixer",
    category: "Kitchen",
    condition: "Good",
    description: "KitchenAid 5-quart stand mixer in red. Great for baking bread, cookies, and cakes.",
    image: "/kitchenaid-pro-line-series-7-quart-bowl-lift-stand-mixer-135fe43ceae246d8ad65ef79689a63f2.jpg",
    location: "Manhattan, NY",
    ownerId: "user_marcus",
    status: "available",
    createdAt: "2025-12-05T09:00:00.000Z",
    updatedAt: "2025-12-05T09:00:00.000Z",
    maxBorrowDays: 3,
    depositAmount: 75,
  },
  {
    id: "item_4",
    name: "Pressure Washer",
    category: "Tools",
    condition: "Good",
    description: "Electric pressure washer 2000 PSI. Great for cleaning patios, driveways, and cars.",
    image: "/public/71QvIwb6ahL.jpg",
    location: "Manhattan, NY",
    ownerId: "user_marcus",
    status: "available",
    createdAt: "2025-12-08T11:00:00.000Z",
    updatedAt: "2025-12-08T11:00:00.000Z",
    maxBorrowDays: 3,
    depositAmount: 80,
  },
  {
    id: "item_5",
    name: "Projector",
    category: "Electronics",
    condition: "New",
    description: "HD 1080p mini projector with HDMI. Perfect for movie nights or presentations.",
    image: "/public/7195242492.jpg",
    location: "Queens, NY",
    ownerId: "user_emily",
    status: "available",
    createdAt: "2025-12-15T16:00:00.000Z",
    updatedAt: "2025-12-15T16:00:00.000Z",
    maxBorrowDays: 2,
    depositAmount: 150,
  },
  {
    id: "item_6",
    name: "Folding Table Set",
    category: "Furniture",
    condition: "Good",
    description: "6ft folding table with 4 chairs. Great for parties, events, or extra seating.",
    image: "/public/71L++VYopSL.jpg",
    location: "Queens, NY",
    ownerId: "user_emily",
    status: "available",
    createdAt: "2025-12-18T13:00:00.000Z",
    updatedAt: "2025-12-18T13:00:00.000Z",
    maxBorrowDays: 3,
    depositAmount: 60,
  },
  {
    id: "item_7",
    name: "Circular Saw",
    category: "Tools",
    condition: "Fair",
    description: "7-1/4 inch circular saw with guide rail. Some wear but works great.",
    image: "/R.jpg",
    location: "Brooklyn, NY",
    ownerId: "user_sarah",
    status: "available",
    createdAt: "2025-12-20T10:30:00.000Z",
    updatedAt: "2025-12-20T10:30:00.000Z",
    maxBorrowDays: 5,
    depositAmount: 40,
  },
  {
    id: "item_8",
    name: "Kayak",
    category: "Outdoor",
    condition: "Good",
    description: "Single-person recreational kayak with paddle. Great for lakes and calm rivers.",
    image: "/Kayaks-for-heavy-individuals.jpg",
    location: "Manhattan, NY",
    ownerId: "user_marcus",
    status: "available",
    createdAt: "2025-12-22T08:00:00.000Z",
    updatedAt: "2025-12-22T08:00:00.000Z",
    maxBorrowDays: 7,
    depositAmount: 200,
  },
]

// Initialize data if not exists
export function initializeData() {
  if (typeof window === "undefined") return

  // Clear localStorage on refresh
  localStorage.removeItem(KEYS.ITEMS)
  localStorage.removeItem(KEYS.REQUESTS)
  
  // Reinitialize with sample data
  localStorage.setItem(KEYS.ITEMS, JSON.stringify(SAMPLE_ITEMS))
  localStorage.setItem(KEYS.REQUESTS, JSON.stringify([]))
}

// Items
export function getItems(): Item[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(KEYS.ITEMS)
  console.log("getItems data:", data)
  return data ? JSON.parse(data) : []
}

export function addItem(item: Omit<Item, "id" | "status" | "createdAt" | "updatedAt">) {
  const items = getItems()
  const newItem: Item = {
    ...item,
    id: generateId(),
    status: "available",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    maxBorrowDays: item.maxBorrowDays || 7,
    depositAmount: item.depositAmount || 0,
  }
  items.push(newItem)
  localStorage.setItem(KEYS.ITEMS, JSON.stringify(items))
  return newItem
}

export function updateItem(itemId: string, updates: Partial<Item>) {
  const items = getItems()
  const index = items.findIndex((i) => i.id === itemId)
  if (index !== -1) {
    items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() }
    localStorage.setItem(KEYS.ITEMS, JSON.stringify(items))
  }
}

export function deleteItem(itemId: string) {
  const items = getItems().filter((i) => i.id !== itemId)
  localStorage.setItem(KEYS.ITEMS, JSON.stringify(items))
  // Also remove related requests
  const requests = getBorrowRequests().filter((r) => r.itemId !== itemId)
  localStorage.setItem(KEYS.REQUESTS, JSON.stringify(requests))
}

// Borrow Requests
export function getBorrowRequests(): BorrowRequest[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(KEYS.REQUESTS)
  return data ? JSON.parse(data) : []
}

export function createBorrowRequest(itemId: string, borrowerId: string) {
  const requests = getBorrowRequests()
  const newRequest: BorrowRequest = {
    id: generateId(),
    itemId,
    borrowerId,
    status: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  requests.push(newRequest)
  localStorage.setItem(KEYS.REQUESTS, JSON.stringify(requests))

  // Update item status
  updateItem(itemId, { status: "requested" })
  return newRequest
}

export function approveBorrowRequest(requestId: string) {
  const requests = getBorrowRequests()
  const items = getItems()
  const index = requests.findIndex((r) => r.id === requestId)
  if (index !== -1) {
    const item = items.find((i) => i.id === requests[index].itemId)
    const borrowedAt = new Date().toISOString()
    const dueDate = new Date()
    dueDate.setDate(dueDate.getDate() + (item?.maxBorrowDays || 7))

    requests[index].status = "approved"
    requests[index].updatedAt = borrowedAt
    requests[index].borrowedAt = borrowedAt
    requests[index].returnDueDate = dueDate.toISOString()
    localStorage.setItem(KEYS.REQUESTS, JSON.stringify(requests))

    // Update item status
    updateItem(requests[index].itemId, { status: "borrowed" })
  }
}

export function rejectBorrowRequest(requestId: string) {
  const requests = getBorrowRequests()
  const index = requests.findIndex((r) => r.id === requestId)
  if (index !== -1) {
    requests[index].status = "rejected"
    requests[index].updatedAt = new Date().toISOString()
    localStorage.setItem(KEYS.REQUESTS, JSON.stringify(requests))

    // Update item status back to available
    updateItem(requests[index].itemId, { status: "available" })
  }
}

export function markAsReturned(requestId: string) {
  const requests = getBorrowRequests()
  const index = requests.findIndex((r) => r.id === requestId)
  if (index !== -1) {
    requests[index].status = "returned"
    requests[index].updatedAt = new Date().toISOString()
    requests[index].returnedAt = new Date().toISOString()
    localStorage.setItem(KEYS.REQUESTS, JSON.stringify(requests))

    // Update item status
    updateItem(requests[index].itemId, { status: "returned" })
  }
}

export function confirmReturn(requestId: string, returnCondition: "good" | "damaged" = "good") {
  const requests = getBorrowRequests()
  const index = requests.findIndex((r) => r.id === requestId)
  if (index !== -1) {
    requests[index].status = "completed"
    requests[index].updatedAt = new Date().toISOString()
    requests[index].returnCondition = returnCondition
    requests[index].depositCharged = returnCondition === "damaged"
    localStorage.setItem(KEYS.REQUESTS, JSON.stringify(requests))

    // Update item status back to available
    updateItem(requests[index].itemId, { status: "available" })
  }
}

export function hasPendingRequest(itemId: string, borrowerId: string): boolean {
  const requests = getBorrowRequests()
  return requests.some(
    (r) => r.itemId === itemId && r.borrowerId === borrowerId && ["pending", "approved"].includes(r.status),
  )
}

export function getPendingRequestsCount(userId: string): number {
  const requests = getBorrowRequests()
  const items = getItems()
  return requests.filter((req) => {
    const item = items.find((i) => i.id === req.itemId)
    return item?.ownerId === userId && req.status === "pending"
  }).length
}
