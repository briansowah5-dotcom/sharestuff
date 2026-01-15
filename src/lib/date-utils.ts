// Utility functions for human-readable timestamps

export function timeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return "just now"

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`

  const weeks = Math.floor(days / 7)
  if (weeks < 4) return `${weeks} week${weeks === 1 ? "" : "s"} ago`

  const months = Math.floor(days / 30)
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`

  const years = Math.floor(days / 365)
  return `${years} year${years === 1 ? "" : "s"} ago`
}

export function timeUntil(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((date.getTime() - now.getTime()) / 1000)

  if (seconds < 0) {
    // Overdue
    const overdueDays = Math.floor(Math.abs(seconds) / 86400)
    if (overdueDays === 0) return "due today"
    return `${overdueDays} day${overdueDays === 1 ? "" : "s"} overdue`
  }

  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60)
    return `${minutes} minute${minutes === 1 ? "" : "s"} left`
  }

  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600)
    return `${hours} hour${hours === 1 ? "" : "s"} left`
  }

  const days = Math.floor(seconds / 86400)
  return `${days} day${days === 1 ? "" : "s"} left`
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function getDueDate(borrowedAt: string, daysToReturn = 7): string {
  const date = new Date(borrowedAt)
  date.setDate(date.getDate() + daysToReturn)
  return date.toISOString()
}
