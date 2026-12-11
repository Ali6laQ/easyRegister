import { cn } from '@/lib/utils'
import { MessageCircle } from 'lucide-react'

interface HeaderProps {
  connected: boolean
  dailyUsed: number
  dailyLimit: number
  onOpenWhatsApp: () => void
}

export function Header({ connected, dailyUsed, dailyLimit, onOpenWhatsApp }: HeaderProps) {
  const ratio = dailyUsed / dailyLimit
  const limitTone =
    ratio >= 1
      ? 'bg-danger-soft text-danger'
      : ratio >= 0.8
        ? 'bg-warning-soft text-warning'
        : 'bg-muted text-muted-foreground'

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 md:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground md:hidden">
            <MessageCircle className="size-5" aria-hidden />
          </span>
          <h1 className="truncate text-base font-semibold md:text-lg">لوحة التسجيلات</h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={cn(
              'hidden items-center rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap sm:inline-flex',
              limitTone,
            )}
          >
            الحد اليومي: <bdi dir="ltr" className="ms-1 tabular-nums">{dailyUsed} / {dailyLimit}</bdi>
          </span>
          <button
            type="button"
            onClick={onOpenWhatsApp}
            aria-label={connected ? 'واتساب متصل، افتح إعدادات الربط' : 'واتساب غير متصل، افتح رمز الربط'}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-colors',
              connected
                ? 'border-success/20 bg-success-soft text-success hover:border-success/40'
                : 'border-danger/20 bg-danger-soft text-danger hover:border-danger/40',
            )}
          >
            <span
              className={cn('size-2 rounded-full', connected ? 'bg-success' : 'bg-danger')}
              aria-hidden
            />
            {connected ? 'متصل' : 'غير متصل'}
          </button>
        </div>
      </div>

      <div className="border-t border-border/60 sm:hidden">
        <p className={cn('mx-auto max-w-5xl px-4 py-1.5 text-center text-xs font-medium', limitTone)}>
          الحد اليومي: <bdi dir="ltr" className="tabular-nums">{dailyUsed} / {dailyLimit}</bdi>
        </p>
      </div>
    </header>
  )
}
