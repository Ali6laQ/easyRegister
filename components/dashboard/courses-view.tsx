import { Plus } from 'lucide-react'
import type { Course } from '@/lib/dashboard-data'
import { CourseCard } from './course-card'

interface CoursesViewProps {
  courses: Course[]
  onAdd: () => void
  onOpenParticipants: (courseId: string) => void
  onUpdate: (courseId: string, patch: Partial<Pick<Course, 'menGroup' | 'womenGroup'>>) => void
  onNotify: (message: string) => void
}

export function CoursesView({ courses, onAdd, onOpenParticipants, onUpdate, onNotify }: CoursesViewProps) {
  return (
    <section aria-labelledby="courses-title" className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="courses-title" className="text-xl font-semibold">
            الدورات
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="tabular-nums">{courses.length}</span> دورات نشطة
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="size-4" aria-hidden />
          إضافة دورة جديدة
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            onOpenParticipants={() => onOpenParticipants(course.id)}
            onUpdate={(patch) => onUpdate(course.id, patch)}
            onNotify={onNotify}
          />
        ))}
      </div>
    </section>
  )
}
