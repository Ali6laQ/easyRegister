'use client'

import { useState } from 'react'
import { Modal } from './modal'
import { GroupSelect } from './course-card'
import { AVAILABLE_GROUPS } from '@/lib/dashboard-data'

interface AddCourseModalProps {
  onClose: () => void
  onCreate: (input: { name: string; menGroup: string; womenGroup: string }) => void
}

const MEN = AVAILABLE_GROUPS.filter((g) => g.includes('الرجال'))
const WOMEN = AVAILABLE_GROUPS.filter((g) => g.includes('النساء') || g.includes('المتدربات'))

export function AddCourseModal({ onClose, onCreate }: AddCourseModalProps) {
  const [name, setName] = useState('')
  const [menGroup, setMenGroup] = useState(MEN[0])
  const [womenGroup, setWomenGroup] = useState(WOMEN[0])
  const [touched, setTouched] = useState(false)

  const trimmed = name.trim()
  const invalid = touched && trimmed.length < 3

  return (
    <Modal
      title="إضافة دورة جديدة"
      description="سيتم إنشاء رابط Webhook خاص بالدورة لتربطه بنموذج Google Forms."
      onClose={onClose}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          setTouched(true)
          if (trimmed.length < 3) return
          onCreate({ name: trimmed, menGroup, womenGroup })
        }}
        noValidate
      >
        <div>
          <label htmlFor="course-name" className="mb-1.5 block text-sm font-medium">
            اسم الدورة
          </label>
          <input
            id="course-name"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched(true)}
            placeholder="مثال: دورة التصوير الفوتوغرافي"
            aria-invalid={invalid}
            aria-describedby={invalid ? 'course-name-error' : undefined}
            className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm placeholder:text-muted-foreground/70 aria-invalid:border-danger"
          />
          {invalid && (
            <p id="course-name-error" className="mt-1.5 text-xs text-danger">
              يرجى إدخال اسم الدورة (٣ أحرف على الأقل).
            </p>
          )}
        </div>

        <GroupSelect id="new-men" label="قروب الرجال" value={menGroup} options={MEN} onChange={setMenGroup} />
        <GroupSelect
          id="new-women"
          label="قروب النساء"
          value={womenGroup}
          options={WOMEN}
          onChange={setWomenGroup}
        />

        <div className="mt-2 flex gap-2">
          <button
            type="submit"
            className="h-11 flex-1 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            إنشاء الدورة
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-lg border border-border bg-card px-5 text-sm font-medium transition-colors hover:bg-muted"
          >
            إلغاء
          </button>
        </div>
      </form>
    </Modal>
  )
}
