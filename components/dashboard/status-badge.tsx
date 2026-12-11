import { cn } from '@/lib/utils'
import { STATUS_LABELS, type ParticipantStatus } from '@/lib/dashboard-data'

const STYLES: Record<ParticipantStatus, { badge: string; dot: string }> = {
  added: { badge: 'bg-success-soft text-success', dot: 'bg-success' },
  pending: { badge: 'bg-warning-soft text-warning', dot: 'bg-warning' },
  failed: { badge: 'bg-danger-soft text-danger', dot: 'bg-danger' },
}

export function StatusBadge({ status }: { status: ParticipantStatus }) {
  const s = STYLES[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        s.badge,
      )}
    >
      <span className={cn('size-1.5 rounded-full', s.dot)} aria-hidden />
      {STATUS_LABELS[status]}
    </span>
  )
}
