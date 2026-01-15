export interface User {
  id: string
  name: string
  email: string
  password: string
  createdAt: string
  phone?: string
  location?: string
  bio?: string
  avatar?: string | null
}

export interface Item {
  id: string
  name: string
  category: string
  condition: "New" | "Good" | "Fair"
  description: string
  image: string | null
  location: string
  ownerId: string
  status: "available" | "requested" | "borrowed" | "returned"
  createdAt: string
  updatedAt: string
  maxBorrowDays?: number
  depositAmount?: number
}

export interface BorrowRequest {
  id: string
  itemId: string
  borrowerId: string
  status: "pending" | "approved" | "rejected" | "returned" | "completed"
  createdAt: string
  updatedAt: string
  borrowedAt?: string
  returnDueDate?: string
  returnedAt?: string
  returnCondition?: string
  depositCharged?: boolean
}

