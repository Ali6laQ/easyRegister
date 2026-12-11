'use client'

import { useMemo, useState } from 'react'
import { Loader2, RotateCw, Search, UserPlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  GENDER_LABELS,
  STATUS_LABELS,
  formatPhone,
  type Course,
  type Participant,
  type StatusFilter,
} from '@/lib/dashboard-data'
import { StatusBadge } from './status-badge'

interface ParticipantsViewProps {
  courses: Course[]
  selectedId: string
  onSelect: (courseId: string) => void
  busyIds: Set<string>
  onAdd: (courseId: string, participantId: string) => void
}

const FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'added', label: STATUS_LABELS.added },
  { id: 'pending', label: STATUS_LABELS.pending },
  { id: 'failed', label: STATUS_LABELS.failed },
]

export function ParticipantsView({ courses, selectedId, onSelect, busyIds, onAdd }: ParticipantsViewProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<StatusFilter>('all')

  const course = courses.find((c) => c.id === selectedId) ?? courses[0]

  const counts = useMemo(() => {
    const base = { all: 0, added: 0, pending: 0, failed: 0 }
    if (!course) return base
    for (const p of course.participants) {
      base.all += 1
      base[p.status] += 1
    }
    return base
  }, [course])

  const visible = useMemo(() => {
    if (!course) return []
    const q = query.trim().replace(/\s+/g, '')
    return course.participants.filter((p) => {
      if (filter !== 'all' && p.status !== filter) return false
      if (!q) return true
      return p.name.replace(/\s+/g, '').includes(q) || p.phone.includes(q.replace(/\D/g, '') || '\u0000')
    })
  }, [course, filter, query])

  if (!course) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
        أضف دورة أولاً لعرض المشاركين.
      </p>
    )
  }

  return (
    <section aria-labelledby="participants-title" className="flex flex-col gap-5">
      <div>
        <h2 id="participants-title" className="text-xl font-semibold">
          المشاركون
        </h2>
        <div className="mt-3 max-w-sm">
          <label htmlFor="course-select" className="sr-only">
            اختر الدورة
          </label>
          <select
            id="course-select"
            value={course.id}
            onChange={(e) => {
              onSelect(e.target.value)
              setFilter('all')
              setQuery('')
            }}
            className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm font-medium"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <label htmlFor="participant-search" className="sr-only">
            بحث بالاسم أو رقم الجوال
          </label>
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            id="participant-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاسم أو رقم الجوال"
            className="h-11 w-full rounded-lg border border-border bg-card ps-10 pe-3 text-sm placeholder:text-muted-foreground/70"
          />
        </div>

        <div
          role="tablist"
          aria-label="تصفية حسب الحالة"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {FILTERS.map((f) => {
            const active = filter === f.id
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground',
                )}
              >
                {f.label}
                <span className={cn('text-xs tabular-nums', active ? 'opacity-70' : 'opacity-60')}>
                  {counts[f.id]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          لا توجد نتائج مطابقة.
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-3 md:hidden">
            {visible.map((p) => (
              <li key={p.id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-balance">{p.name}</p>
                    <Phone value={p.phone} className="mt-1 block text-sm text-muted-foreground" />
                  </div>
                  <StatusBadge status={p.status} />
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <GroupTag gender={p.gender} />
                  <ActionButton
                    participant={p}
                    busy={busyIds.has(p.id)}
                    onClick={() => onAdd(course.id, p.id)}
                  />
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 text-start font-medium">
                    الاسم
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-medium">
                    رقم الجوال
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-medium">
                    القروب
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-medium">
                    الحالة
                  </th>
                  <th scope="col" className="px-4 py-3 text-end font-medium">
                    <span className="sr-only">الإجراء</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visible.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-4 py-3.5 font-medium">{p.name}</td>
                    <td className="px-4 py-3.5 text-muted-foreground">
                      <Phone value={p.phone} />
                    </td>
                    <td className="px-4 py-3.5">
                      <GroupTag gender={p.gender} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3.5 text-end">
                      <ActionButton
                        participant={p}
                        busy={busyIds.has(p.id)}
                        onClick={() => onAdd(course.id, p.id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}

function Phone({ value, className }: { value: string; className?: string }) {
  return (
    <bdi dir="ltr" className={cn('tabular-nums', className)}>
      {formatPhone(value)}
    </bdi>
  )
}

function GroupTag({ gender }: { gender: Participant['gender'] }) {
  return (
    <span className="inline-flex items-center rounded-md border border-border bg-muted/50 px-2 py-0.5 text-xs font-medium text-muted-foreground">
      {GENDER_LABELS[gender]}
    </span>
  )
}

interface ActionButtonProps {
  participant: Participant
  busy: boolean
  onClick: () => void
}

function ActionButton({ participant, busy, onClick }: ActionButtonProps) {
  if (participant.status === 'added') return null
  const retry = participant.status === 'failed'
  const Icon = busy ? Loader2 : retry ? RotateCw : UserPlus
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
    >
      <Icon className={cn('size-4', busy && 'animate-spin')} aria-hidden />
      {busy ? 'جارٍ الإضافة…' : retry ? 'إعادة محاولة' : 'إضافة يدوية'}
    </button>
  )
}
