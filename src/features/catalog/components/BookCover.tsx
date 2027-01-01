import { BookOpen } from 'lucide-react'
import { supabaseConfig } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import type { Product } from '../types'

/** Practice covers live in public/. Uploaded covers live in Supabase Storage. */
export function coverUrl(path: string) {
  if (path.startsWith('/') || !supabaseConfig) return path
  return `${supabaseConfig.url}/storage/v1/object/public/product-images/${path}`
}

type Props = { product: Product; className?: string; /** Use when the name is already beside it. */ decorative?: boolean }

export function BookCover({ product, className, decorative = false }: Props) {
  if (!product.image_path) {
    return (
      <div className={cn('flex aspect-[5/7] items-center justify-center rounded-md bg-muted', className)}>
        <BookOpen aria-hidden="true" className="size-1/3 text-muted-foreground" />
      </div>
    )
  }
  return (
    <img
      src={coverUrl(product.image_path)}
      alt={decorative ? '' : `Cover of ${product.name}`}
      width={300}
      height={420}
      loading="lazy"
      decoding="async"
      className={cn('aspect-[5/7] h-auto rounded-md object-cover', className)}
    />
  )
}
