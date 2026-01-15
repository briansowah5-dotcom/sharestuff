import type { User } from "./types"

const AUTH_KEYS = {
  REGISTERED_USERS: "sharestuff_registered_users",
  LOGGED_IN_USER: "sharestuff_logged_in_user",
}

const generateId = () => Math.random().toString(36).substring(2) + Date.now().toString(36)

const SAMPLE_USERS: User[] = [
  {
    id: "user_sarah",
    name: "Sarah Mitchell",
    email: "sarah@gmail.com",
    password: "password123",
    createdAt: "2025-10-15T10:00:00.000Z",
    location: "Brooklyn, NY",
    bio: "Love sharing tools and outdoor gear with neighbors!",
  },
  {
    id: "user_marcus",
    name: "Marcus Johnson",
    email: "marcus@gmail.com",
    password: "password123",
    createdAt: "2025-11-02T14:30:00.000Z",
    location: "Manhattan, NY",
    bio: "DIY enthusiast with lots of tools to share.",
  },
  {
    id: "user_emily",
    name: "Emily Chen",
    email: "emily@gmail.com",
    password: "password123",
    createdAt: "2025-12-01T09:15:00.000Z",
    location: "Queens, NY",
    bio: "Passionate about sustainability and community sharing.",
  },
]

// Initialize sample users - always ensure they exist
function initializeSampleUsers() {
  if (typeof window === "undefined") return
  const existingUsers = localStorage.getItem(AUTH_KEYS.REGISTERED_USERS)
  
  if (!existingUsers) {
    localStorage.setItem(AUTH_KEYS.REGISTERED_USERS, JSON.stringify(SAMPLE_USERS))
  } else {
    try {
      const parsed = JSON.parse(existingUsers)
      // If no users or invalid, reset to sample users
      if (!Array.isArray(parsed) || parsed.length === 0) {
        localStorage.setItem(AUTH_KEYS.REGISTERED_USERS, JSON.stringify(SAMPLE_USERS))
      }
    } catch {
      localStorage.setItem(AUTH_KEYS.REGISTERED_USERS, JSON.stringify(SAMPLE_USERS))
    }
  }
}

// Initialize on module load
if (typeof window !== "undefined") {
  initializeSampleUsers()
}

// Get all registered users
export function getRegisteredUsers(): User[] {
  if (typeof window === "undefined") return []
  try {
    const data = localStorage.getItem(AUTH_KEYS.REGISTERED_USERS)
    if (!data) {
      initializeSampleUsers()
      return JSON.parse(localStorage.getItem(AUTH_KEYS.REGISTERED_USERS) || '[]')
    }
    const users = JSON.parse(data)
    return Array.isArray(users) ? users : []
  } catch {
    return []
  }
}

// Register a new user
export function registerUser(
  name: string,
  email: string,
  password: string,
): { success: boolean; error?: string; user?: User } {
  const users = getRegisteredUsers()

  // Check if email already exists
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, error: "Email already registered" }
  }

  const newUser: User = {
    id: generateId(),
    name,
    email: email.toLowerCase(),
    password, // In a real app, this would be hashed
    createdAt: new Date().toISOString(),
  }

  users.push(newUser)
  localStorage.setItem(AUTH_KEYS.REGISTERED_USERS, JSON.stringify(users))

  // Auto login after registration
  localStorage.setItem(AUTH_KEYS.LOGGED_IN_USER, newUser.id)

  return { success: true, user: newUser }
}

// Login user
export function loginUser(email: string, password: string): { success: boolean; error?: string; user?: User } {
  const users = getRegisteredUsers()
  console.log('Login attempt:', { email, password })
  console.log('Available users:', users)
  
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
  console.log('Found user:', user)

  if (!user) {
    return { success: false, error: "No account found with this email" }
  }

  if (user.password !== password) {
    return { success: false, error: "Incorrect password" }
  }

  localStorage.setItem(AUTH_KEYS.LOGGED_IN_USER, user.id)
  return { success: true, user }
}

// Get currently logged in user
export function getLoggedInUser(): User | null {
  if (typeof window === "undefined") return null
  const userId = localStorage.getItem(AUTH_KEYS.LOGGED_IN_USER)
  if (!userId) return null

  const users = getRegisteredUsers()
  return users.find((u) => u.id === userId) || null
}

// Logout user
export function logoutUser() {
  if (typeof window === "undefined") return
  localStorage.removeItem(AUTH_KEYS.LOGGED_IN_USER)
}

// Update user profile
export function updateUser(
  userId: string,
  updates: {
    name?: string
    email?: string
    password?: string
    phone?: string
    location?: string
    bio?: string
    avatar?: string | null
  },
): { success: boolean; error?: string; user?: User } {
  const users = getRegisteredUsers()
  const userIndex = users.findIndex((u) => u.id === userId)

  if (userIndex === -1) {
    return { success: false, error: "User not found" }
  }

  // Check if new email already exists (if email is being changed)
  if (updates.email && updates.email.toLowerCase() !== users[userIndex].email.toLowerCase()) {
    if (users.some((u) => u.email.toLowerCase() === updates.email!.toLowerCase())) {
      return { success: false, error: "Email already in use" }
    }
  }

  const updatedUser: User = {
    ...users[userIndex],
    name: updates.name ?? users[userIndex].name,
    email: updates.email?.toLowerCase() ?? users[userIndex].email,
    password: updates.password ?? users[userIndex].password,
    phone: updates.phone ?? users[userIndex].phone,
    location: updates.location ?? users[userIndex].location,
    bio: updates.bio ?? users[userIndex].bio,
    avatar: updates.avatar !== undefined ? updates.avatar : users[userIndex].avatar,
  }

  users[userIndex] = updatedUser
  localStorage.setItem(AUTH_KEYS.REGISTERED_USERS, JSON.stringify(users))

  return { success: true, user: updatedUser }
}

// Check if user is logged in
export function isLoggedIn(): boolean {
  return getLoggedInUser() !== null
}
