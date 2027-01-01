import { isPractice } from '@/lib/practice'

export function PracticeNote() {
  if (!isPractice) return null
  return (
    <p className="mb-4 rounded-md bg-muted px-3 py-2 text-sm font-medium">
      Practice preview. This is sample data, and nothing is saved.
    </p>
  )
}
