'use client'

import { useState } from 'react'
import { Check, ChevronDown, Copy, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AVAILABLE_GROUPS, courseStats, type Course } from '@/lib/dashboard-data'

interface CourseCardProps {
  course: Course
  onOpenParticipants: () => void
  onUpdate: (patch: Partial<Pick<Course, 'menGroup' | 'womenGroup'>>) => void
  onNotify: (message: string) => void
}

export function CourseCard({ course, onOpenParticipants, onUpdate, onNotify }: CourseCardProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const stats = courseStats(course)
  const settingsId = `settings-${course.id}`

  async function copyWebhook() {
    try {
      await navigator.clipboard.writeText(course.webhookUrl)
    } catch {
      const el = document.createElement('textarea')
      el.value = course.webhookUrl
      el.style.position = 'fixed'
      el.style.opacity = '0'
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      el.remove()
    }
    setCopied(true)
    onNotify('تم نسخ رابط الـ Webhook')
    setTimeout(() => setCopied(false), 1800)
  }

  const menGroups = AVAILABLE_GROUPS.filter((g) => g.includes('الرجال'))
  const womenGroups = AVAILABLE_GROUPS.filter((g) => g.includes('النساء') || g.includes('المتدربات'))

  return (
    <article className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-balance">{course.name}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Users className="size-4" aria-hidden />
              <span className="tabular-nums">{stats.total}</span> مسجّل
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenParticipants}
            className="h-9 shrink-0 rounded-lg border border-border bg-card px-3.5 text-sm font-medium transition-colors hover:bg-muted"
          >
            عرض المشاركين
          </button>
        </div>

        <dl className="grid grid-cols-3 gap-2">
          <Stat label="تمت الإضافة" value={stats.added} tone="bg-success-soft text-success" />
          <Stat label="في الانتظار" value={stats.pending} tone="bg-warning-soft text-warning" />
          <Stat label="لم تتم" value={stats.failed} tone="bg-danger-soft text-danger" />
        </dl>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={settingsId}
          className="flex h-10 items-center justify-between rounded-lg bg-muted/60 px-3 text-sm font-medium transition-colors hover:bg-muted"
        >
          إعدادات القروبات والربط
          <ChevronDown
            className={cn('size-4 text-muted-foreground transition-transform', open && 'rotate-180')}
            aria-hidden
          />
        </button>

        {open && (
          <div id={settingsId} className="animate-fade flex flex-col gap-4">
            <GroupSelect
              id={`men-${course.id}`}
              label="قروب الرجال"
              value={course.menGroup}
              options={menGroups}
              onChange={(menGroup) => onUpdate({ menGroup })}
            />
            <GroupSelect
              id={`women-${course.id}`}
              label="قروب النساء"
              value={course.womenGroup}
              options={womenGroups}
              onChange={(womenGroup) => onUpdate({ womenGroup })}
            />

            <div>
              <p className="mb-1.5 text-sm font-medium">رابط Webhook لنموذج Google Forms</p>
              <div className="flex items-center gap-2">
                <div
                  dir="ltr"
                  className="h-10 min-w-0 flex-1 truncate rounded-lg border border-border bg-muted/50 px-3 text-left text-xs leading-10 text-muted-foreground"
                  title={course.webhookUrl}
                >
                  {course.webhookUrl}
                </div>
                <button
                  type="button"
                  onClick={copyWebhook}
                  aria-label="نسخ رابط الـ Webhook"
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-lg border transition-colors',
                    copied
                      ? 'border-success/30 bg-success-soft text-success'
                      : 'border-border bg-card hover:bg-muted',
                  )}
                >
                  {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className={cn('rounded-lg px-3 py-2.5 text-center', tone)}>
      <dd className="text-lg font-semibold tabular-nums">{value}</dd>
      <dt className="text-xs">{label}</dt>
    </div>
  )
}

interface GroupSelectProps {
  id: string
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}

export function GroupSelect({ id, label, value, options, onChange }: GroupSelectProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-full appearance-none rounded-lg border border-border bg-card ps-3 pe-9 text-sm"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute start-auto end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
      </div>
    </div>
  )
}
