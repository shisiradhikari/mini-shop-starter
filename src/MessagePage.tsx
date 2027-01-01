import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

/** A page with one message, such as a wrong address or a missing book. */
export function MessagePage({ title, text }: { title: string; text: string }) {
  return (
    <>
      <title>{`${title} | Mini Shop`}</title>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 max-w-prose text-muted-foreground">{text}</p>
      <Button asChild className="mt-6"><Link to="/books">See all books</Link></Button>
    </>
  )
}
