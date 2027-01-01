import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

/** My books and My orders open from Account, so this leads back there. */
export function BackToAccount() {
  return (
    <Button asChild variant="ghost" className="mb-2 -ml-4">
      <Link to="/account"><ArrowLeft aria-hidden="true" />Account</Link>
    </Button>
  )
}
