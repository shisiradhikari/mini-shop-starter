import { Camera } from 'lucide-react'
import { useCallback, useEffect, useId, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Field, FieldError, focusFirstError } from '@/components/Field'
import { LoadStatus } from '@/components/LoadStatus'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { ErrorNotice } from '@/features/auth/components/Notice'
import { coverUrl } from '@/features/catalog/components/BookCover'
import { useProducts } from '@/features/catalog/ProductsContext'
import { categories, type Category, type Product } from '@/features/catalog/types'
import { nprToPaisa } from '@/lib/money'
import { isPractice } from '@/lib/practice'
import { useLoad } from '@/lib/useLoad'
import { loadBooks, photoProblem, saveBook, uploadPhoto } from './books'

// Below this, 20% rent would round down to nothing.
const MIN_PRICE_PAISA = 1500
const MAX_PRICE_PAISA = 10_000_000

const switches = [
  { name: 'can_rent', label: 'Can be rented', hint: 'Rent price is 20% of the buy price. The deposit is the rest.' },
  { name: 'can_read_online', label: 'Can be read online', hint: "Only turn this on if you have the publisher's permission." },
  { name: 'trending', label: 'Show a Trending label', hint: '' },
  { name: 'active', label: 'Show in shop', hint: '' },
] as const

type Errors = Partial<Record<'photo' | 'name' | 'author' | 'price' | 'stock', string>>

function PhotoPicker({ current, file, onPick, error }: {
  current: string | null
  file: File | null
  onPick: (file: File | null) => void
  error?: string
}) {
  const id = useId()
  const [preview, setPreview] = useState<string | null>(null)
  useEffect(() => {
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  const shown = preview ?? (current && coverUrl(current))
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">Cover photo</label>
      <div className="relative flex min-h-44 flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed bg-card p-4 text-center focus-within:ring-2 focus-within:ring-ring">
        {shown ? (
          <img src={shown} alt="Cover you chose" className="max-h-48 rounded-md" />
        ) : (
          <Camera aria-hidden="true" className="size-10 text-muted-foreground" />
        )}
        <span className="font-medium">{shown ? 'Tap to change the photo' : 'Tap to upload cover photo'}</span>
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png"
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-hint`}
          onChange={(event) => onPick(event.target.files?.[0] ?? null)}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </div>
      <div id={`${id}-hint`}>
        {error ? (
          <FieldError>{error}</FieldError>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">
            JPG or PNG, up to 2 MB. Use a photo you have permission to use.
          </p>
        )}
      </div>
    </div>
  )
}

function BookForm({ book }: { book?: Product }) {
  const navigate = useNavigate()
  const { reload } = useProducts()
  const [file, setFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [problem, setProblem] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isBusy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (name: string) => String(data.get(name) ?? '').trim()
    const price = nprToPaisa(text('price'))
    const stock = /^\d{1,6}$/.test(text('stock')) ? Number(text('stock')) : null

    const found: Errors = {}
    const photo = file && photoProblem(file)
    if (photo) found.photo = photo
    if (!text('name')) found.name = 'Type the title.'
    if (!text('author')) found.author = 'Type the author.'
    if (price === null) found.price = 'Type a price in numbers, such as 395 or 395.50.'
    else if (price < MIN_PRICE_PAISA) found.price = 'The price must be at least NPR 15.'
    else if (price > MAX_PRICE_PAISA) found.price = 'The price must be NPR 100,000 or less.'
    if (stock === null) {
      found.stock = text('stock').startsWith('-') ? 'Stock cannot be less than 0.' : 'Type a whole number, such as 8.'
    }
    setErrors(found)
    setProblem(null)
    if (price === null || stock === null || Object.keys(found).length > 0) return focusFirstError(form)

    setIsBusy(true)
    try {
      const image_path = file && !isPractice ? await uploadPhoto(file) : (book?.image_path ?? null)
      await saveBook(
        {
          name: text('name'),
          name_ne: text('name_ne'),
          author: text('author'),
          category: text('category') as Category,
          description: text('description'),
          price_paisa: price,
          stock,
          image_path,
          can_rent: data.has('can_rent'),
          can_read_online: data.has('can_read_online'),
          trending: data.has('trending'),
          active: data.has('active'),
        },
        book?.id,
      )
      reload()
      navigate('/admin/books')
    } catch (error) {
      console.error('Could not save the book.', error)
      setProblem('The book was not saved. Check your internet connection, then try again.')
      setIsBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 grid max-w-xl gap-6 lg:max-w-5xl lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      <PhotoPicker
        current={book?.image_path ?? null}
        file={file && !photoProblem(file) ? file : null}
        onPick={(next) => {
          setFile(next)
          setErrors((now) => ({ ...now, photo: (next && photoProblem(next)) ?? undefined }))
        }}
        error={errors.photo}
      />
      <div className="grid gap-6">
        <Field label="Title" name="name" maxLength={200} defaultValue={book?.name} placeholder="e.g. Seto Dharti" error={errors.name} />
        <Field label="Nepali title (you can leave this empty)" name="name_ne" lang="ne" maxLength={200} defaultValue={book?.name_ne} />
        <Field label="Author" name="author" maxLength={200} defaultValue={book?.author} placeholder="e.g. Amar Neupane" error={errors.author} />
        <div>
          <label htmlFor="category" className="mb-2 block font-medium">Category</label>
          <Select id="category" name="category" defaultValue={book?.category ?? 'novel'}>
            {categories.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </div>
        <Field multiline label="Description" name="description" maxLength={2000} defaultValue={book?.description} placeholder="Short summary of the book" />
        <div className="grid items-start gap-6 md:grid-cols-2">
          <Field
            label="Buy price (NPR)"
            name="price"
            inputMode="decimal"
            defaultValue={book && String(book.price_paisa / 100)}
            placeholder="395"
            error={errors.price}
          />
          <Field label="Stock" name="stock" inputMode="numeric" defaultValue={book?.stock} placeholder="8" error={errors.stock} />
        </div>
        <Card className="divide-y divide-muted px-4">
          {switches.map(({ name, label, hint }) => (
            <label key={name} className="flex min-h-16 cursor-pointer items-center justify-between gap-4 py-4">
              <span>
                <span className="block font-medium">{label}</span>
                {hint && <span className="mt-1 block text-sm text-muted-foreground">{hint}</span>}
              </span>
              <Switch name={name} defaultChecked={book ? book[name] : name === 'can_rent' || name === 'active'} />
            </label>
          ))}
        </Card>
        {book?.can_read_online && (
          <Button asChild variant="outline"><Link to={`/admin/books/${book.id}/text`}>Add or edit the online text</Link></Button>
        )}
        {problem && <ErrorNotice>{problem}</ErrorNotice>}
        <div className="grid gap-2">
          <Button type="submit" aria-disabled={isBusy} className="min-h-12 aria-disabled:opacity-50">
            {isBusy ? 'Saving…' : 'Save book'}
          </Button>
          <Button asChild variant="outline" className="min-h-12"><Link to="/admin/books">Cancel</Link></Button>
        </div>
      </div>
    </form>
  )
}

export function BookFormPage() {
  const { id } = useParams()
  const load = useCallback(async () => (id ? (await loadBooks()).find((book) => book.id === id) : undefined), [id])
  const { state, retry } = useLoad(load)
  const title = id ? 'Edit book' : 'Add a book'
  return (
    <>
      <title>{`${title} | Admin`}</title>
      <h1 className="text-3xl font-bold">{title}</h1>
      {state.status !== 'ready' ? (
        <LoadStatus status={state.status} what="the book" onRetry={retry} />
      ) : id && !state.data ? (
        <p className="mt-6">We could not find that book. <Link to="/admin/books" className="underline">See all books</Link></p>
      ) : (
        <BookForm key={id ?? 'new'} book={state.data} />
      )}
    </>
  )
}
