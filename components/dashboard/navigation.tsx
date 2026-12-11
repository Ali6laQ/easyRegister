import { cn } from '@/lib/utils'
import { BookOpen, MessageCircle, Settings2, Users } from 'lucide-react'

export type TabId = 'courses' | 'participants' | 'whatsapp'

const TABS: { id: TabId; label: string; icon: typeof BookOpen }[] = [
  { id: 'courses', label: 'الدورات', icon: BookOpen },
  { id: 'participants', label: 'المشاركون', icon: Users },
  { id: 'whatsapp', label: 'ربط واتساب', icon: Settings2 },
]

interface NavigationProps {
  active: TabId
  onChange: (tab: TabId) => void
}

export function BottomNav({ active, onChange }: NavigationProps) {
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-3">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onChange(id)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex w-full flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors',
                  isActive ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                <span
                  className={cn(
                    'flex h-7 w-14 items-center justify-center rounded-full transition-colors',
                    isActive && 'bg-muted',
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                {label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function Sidebar({ active, onChange }: NavigationProps) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-e border-border bg-card px-4 py-6 md:flex">
      <div className="mb-8 flex items-center gap-3 px-2">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <MessageCircle className="size-5" aria-hidden />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold">منظّم الدورات</p>
          <p className="text-xs text-muted-foreground">إضافة تلقائية للقروبات</p>
        </div>
      </div>

      <nav aria-label="التنقل الرئيسي">
        <ul className="flex flex-col gap-1">
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = active === id
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onChange(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
