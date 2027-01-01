import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MIN_PASSWORD } from '../auth'

type Props = {
  value: string
  onChange: (value: string) => void
  /** True when choosing a password, false when typing an old one. */
  isNew: boolean
}

export function PasswordField({ value, onChange, isNew }: Props) {
  const id = useId()
  const [isShown, setIsShown] = useState(false)
  const Icon = isShown ? EyeOff : Eye
  return (
    <div>
      <label htmlFor={id} className="font-medium">{isNew ? 'New password' : 'Password'}</label>
      <div className="relative mt-2">
        <Input
          id={id}
          name="password"
          type={isShown ? 'text' : 'password'}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          autoCapitalize="none"
          spellCheck={false}
          required
          minLength={isNew ? MIN_PASSWORD : undefined}
          aria-describedby={isNew ? `${id}-help` : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="pr-14"
        />
        <Button
          variant="ghost"
          type="button"
          aria-label={isShown ? 'Hide password' : 'Show password'}
          onClick={() => setIsShown(!isShown)}
          className="absolute top-0.5 right-1 size-11 p-0"
        >
          <Icon aria-hidden="true" />
        </Button>
      </div>
      {isNew && (
        <p id={`${id}-help`} className="mt-1 text-sm text-muted-foreground">
          Use at least {MIN_PASSWORD} characters.
        </p>
      )}
    </div>
  )
}
