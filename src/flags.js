import { useCallback, useState } from 'react'

const MOST = 8 // planting another takes up the oldest

const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('flags'))
    return saved
      .filter(({ x, y }) => [x, y].every((n) => n >= 0 && n <= 1))
      .slice(-MOST)
  } catch {
    return []
  }
}

// Flags are kept as places on the range, so they ride along when it moves.
export function useFlags() {
  const [flags, setFlags] = useState(read)
  const save = useCallback((next) => {
    setFlags(next)
    try {
      localStorage.setItem('flags', JSON.stringify(next))
    } catch {
      // Without storage the flags last until the page closes.
    }
  }, [])
  return {
    flags,
    plant: (flag) => save([...flags, flag].slice(-MOST)),
    remove: (index) => save(flags.filter((_, i) => i !== index)),
    clear: () => save([]),
  }
}
