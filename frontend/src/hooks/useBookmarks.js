import { useCallback, useEffect, useState } from 'react'

const KEY = 'daykares_bookmarks'

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function useBookmarks() {
  const [ids, setIds] = useState(() =>
    typeof window === 'undefined' ? [] : read(),
  )

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(ids))
  }, [ids])

  const toggle = useCallback((id) => {
    setIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }, [])

  const has = useCallback((id) => ids.includes(id), [ids])

  return { bookmarkIds: ids, toggleBookmark: toggle, isBookmarked: has }
}
