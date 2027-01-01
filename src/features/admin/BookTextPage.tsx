import { ArrowLeft } from 'lucide-react'
import { useCallback, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { Field } from '@/components/Field'
import { LoadStatus } from '@/components/LoadStatus'
import { Button } from '@/components/ui/button'
import { loadBookText, saveBookText } from '@/features/library/library'
import { useLoad } from '@/lib/useLoad'

export function BookTextPage() {
  const { id = '' } = useParams()
  const load = useCallback(() => loadBookText(id), [id])
  const { state, retry } = useLoad(load)
  const [message, setMessage] = useState('')
  const [isBusy, setIsBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isBusy) return
    setIsBusy(true)
    try {
      const count = await saveBookText(id, String(new FormData(event.currentTarget).get('text') ?? ''))
      setMessage(`Saved ${count} ${count === 1 ? 'page' : 'pages'}.`)
    } catch (error) {
      console.error('Could not save the text.', error)
      setMessage('The text was not saved. Please try again.')
    }
    setIsBusy(false)
  }

  return (
    <div className="max-w-2xl">
      <title>Online text | Admin</title>
      <Button asChild variant="ghost" className="-ml-4">
        <Link to={`/admin/books/${id}`}><ArrowLeft aria-hidden="true" />Back to the book</Link>
      </Button>
      <h1 className="mt-2 text-3xl font-bold">Online text</h1>
      <p className="mt-2 text-muted-foreground">
        Add text only if you have the publisher's permission. Only readers who paid can open it.
      </p>
      {state.status !== 'ready' ? (
        <LoadStatus status={state.status} what="the text" onRetry={retry} />
      ) : (
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <Field
            multiline
            label="Book text"
            name="text"
            lang="ne"
            defaultValue={state.data}
            hint="To start a new page, type --- on its own line."
            className="min-h-96"
          />
          <p role="status" className="font-medium empty:hidden">{message}</p>
          <Button type="submit" aria-disabled={isBusy} className="min-h-12 aria-disabled:opacity-50">
            {isBusy ? 'Saving…' : 'Save text'}
          </Button>
        </form>
      )}
    </div>
  )
}
