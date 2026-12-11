'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { type Course } from '@/lib/dashboard-data'
import { api } from '@/lib/api'
import { Header } from './header'
import { BottomNav, Sidebar, type TabId } from './navigation'
import { CoursesView } from './courses-view'
import { ParticipantsView } from './participants-view'
import { AddCourseModal } from './add-course-modal'
import { Modal } from './modal'
import { WhatsAppPanel, type SafetySettings } from './whatsapp-panel'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

function mapCourseFromServer(c: any): Course {
  return {
    id: String(c.id),
    name: c.name,
    menGroup: c.men_group_id || '',
    womenGroup: c.women_group_id || '',
    webhookUrl: `${API_URL}/api/webhook/${c.webhook_token}`,
    participants: c.participants || [],
  }
}

export function Dashboard() {
  const [tab, setTab] = useState<TabId>('courses')
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [connected, setConnected] = useState(true)
  const [settings, setSettings] = useState<SafetySettings>({ randomDelay: true, dailyLimit: 20 })
  const [dailyUsed, setDailyUsed] = useState(12)
  const [addingCourse, setAddingCourse] = useState(false)
  const [whatsappOpen, setWhatsappOpen] = useState(false)
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const notify = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  const loadCourses = useCallback(async () => {
    try {
      const data = await api.getCourses()
      const mapped = data.map(mapCourseFromServer)
      setCourses(mapped)
      if (mapped.length > 0) {
        setSelectedId((prev) => prev || mapped[0].id)
      }
    } catch (err: any) {
      notify(err.message || 'تعذّر الاتصال بالسيرفر')
    }
  }, [notify])

  useEffect(() => {
    loadCourses()
  }, [loadCourses])

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
    }
  }, [])

  const closeAdd = useCallback(() => setAddingCourse(false), [])
  const closeWhatsapp = useCallback(() => setWhatsappOpen(false), [])

  function handleConnect() {
    setConnected(true)
    setWhatsappOpen(false)
    notify('تم ربط واتساب بنجاح')
  }

  function handleDisconnect() {
    setConnected(false)
    notify('تم قطع اتصال واتساب')
  }

  async function handleCreateCourse(input: { name: string; menGroup: string; womenGroup: string }) {
    try {
      await api.createCourse({
        name: input.name,
        men_group_id: input.menGroup,
        women_group_id: input.womenGroup,
      })
      setAddingCourse(false)
      await loadCourses()
      notify('تمت إضافة الدورة بنجاح')
    } catch (err: any) {
      notify(err.message || 'فشل إنشاء الدورة')
    }
  }

  async function handleUpdateCourse(courseId: string, patch: Partial<Pick<Course, 'menGroup' | 'womenGroup'>>) {
    setCourses((prev) => prev.map((c) => (c.id === courseId ? { ...c, ...patch } : c)))

    try {
      await api.updateCourse(courseId, {
        ...(patch.menGroup !== undefined ? { men_group_id: patch.menGroup } : {}),
        ...(patch.womenGroup !== undefined ? { women_group_id: patch.womenGroup } : {}),
      })
      notify('تم حفظ التعديلات')
    } catch (err: any) {
      notify(err.message || 'فشل حفظ التعديلات')
      loadCourses()
    }
  }

  function handleAddParticipant(courseId: string, participantId: string) {
    if (!connected) {
      notify('واتساب غير متصل، اربط الحساب أولاً')
      setWhatsappOpen(true)
      return
    }
    if (dailyUsed >= settings.dailyLimit) {
      notify('تم بلوغ الحد اليومي للإضافة')
      return
    }

    setBusyIds((prev) => new Set(prev).add(participantId))
    const delay = settings.randomDelay ? 900 + Math.random() * 1400 : 500

    setTimeout(() => {
      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseId
            ? {
              ...c,
              participants: c.participants.map((p) =>
                p.id === participantId ? { ...p, status: 'added' } : p,
              ),
            }
            : c,
        ),
      )
      setDailyUsed((n) => n + 1)
      setBusyIds((prev) => {
        const next = new Set(prev)
        next.delete(participantId)
        return next
      })
      notify('تمت إضافة المشارك إلى القروب')
    }, delay)
  }

  return (
    <div className="flex min-h-dvh">
      <Sidebar active={tab} onChange={setTab} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          connected={connected}
          dailyUsed={dailyUsed}
          dailyLimit={settings.dailyLimit}
          onOpenWhatsApp={() => setWhatsappOpen(true)}
        />

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 md:px-8 md:pt-8 md:pb-12">
          {tab === 'courses' && (
            <CoursesView
              courses={courses}
              onAdd={() => setAddingCourse(true)}
              onOpenParticipants={(id) => {
                setSelectedId(id)
                setTab('participants')
              }}
              onUpdate={handleUpdateCourse}
              onNotify={notify}
            />
          )}

          {tab === 'participants' && (
            <ParticipantsView
              courses={courses}
              selectedId={selectedId}
              onSelect={setSelectedId}
              busyIds={busyIds}
              onAdd={handleAddParticipant}
            />
          )}

          {tab === 'whatsapp' && (
            <section aria-labelledby="wa-title" className="mx-auto flex max-w-md flex-col gap-5">
              <h2 id="wa-title" className="text-xl font-semibold">
                ربط واتساب
              </h2>
              <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <WhatsAppPanel
                  connected={connected}
                  onConnect={handleConnect}
                  onDisconnect={handleDisconnect}
                  settings={settings}
                  onSettingsChange={setSettings}
                />
              </div>
            </section>
          )}
        </main>
      </div>

      <BottomNav active={tab} onChange={setTab} />

      {addingCourse && <AddCourseModal onClose={closeAdd} onCreate={handleCreateCourse} />}

      {whatsappOpen && (
        <Modal
          title="ربط واتساب"
          description="امسح الرمز لربط حساب واتساب الذي سيتم الإضافة منه."
          onClose={closeWhatsapp}
        >
          <WhatsAppPanel
            connected={connected}
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
            settings={settings}
            onSettingsChange={setSettings}
          />
        </Modal>
      )}

      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 md:bottom-8">
        {toast && (
          <p className="animate-sheet rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-lg">
            {toast}
          </p>
        )}
      </div>
    </div>
  )
}