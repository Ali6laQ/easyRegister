'use client'

import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { CheckCircle2, LogOut, RefreshCw, ScanLine } from 'lucide-react'
import { Switch } from './switch'

export interface SafetySettings {
  randomDelay: boolean
  dailyLimit: number
}

interface WhatsAppPanelProps {
  connected: boolean
  onConnect: () => void
  onDisconnect: () => void
  settings: SafetySettings
  onSettingsChange: (next: SafetySettings) => void
}

const STEPS = [
  'افتح واتساب على هاتفك',
  'اضغط على ⋮ ثم «الأجهزة المرتبطة»',
  'اضغط «ربط جهاز» ووجّه الكاميرا نحو الرمز',
]

export function WhatsAppPanel({
  connected,
  onConnect,
  onDisconnect,
  settings,
  onSettingsChange,
}: WhatsAppPanelProps) {
  const [qrSeed, setQrSeed] = useState(1)

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="wa-connection" className="flex flex-col items-center gap-4">
        <h3 id="wa-connection" className="sr-only">
          حالة الربط
        </h3>

        {connected ? (
          <div className="flex w-full flex-col items-center gap-3 rounded-xl border border-border bg-success-soft px-4 py-8 text-center">
            <CheckCircle2 className="size-10 text-success" aria-hidden />
            <div>
              <p className="font-semibold text-success">واتساب متصل</p>
              <p className="mt-1 text-sm text-muted-foreground">
                الرقم المرتبط:{' '}
                <bdi dir="ltr" className="font-medium text-foreground">
                  +966 50 987 6543
                </bdi>
              </p>
            </div>
            <button
              type="button"
              onClick={onDisconnect}
              className="mt-1 inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-danger transition-colors hover:bg-danger-soft"
            >
              <LogOut className="size-4" aria-hidden />
              قطع الاتصال
            </button>
          </div>
        ) : (
          <>
            <div className="relative rounded-xl border border-border bg-card p-4 shadow-sm">
              <QRCodeSVG
                key={qrSeed}
                value={`whatsapp-web-session-demo-${qrSeed}`}
                size={184}
                level="M"
                marginSize={0}
                fgColor="#1f2937"
                bgColor="#ffffff"
                role="img"
                aria-label="رمز QR لربط واتساب"
              />
            </div>

            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={onConnect}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <ScanLine className="size-4" aria-hidden />
                محاكاة المسح والربط
              </button>
              <button
                type="button"
                onClick={() => setQrSeed((s) => s + 1)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted"
              >
                <RefreshCw className="size-4" aria-hidden />
                تحديث الرمز
              </button>
            </div>

            <ol className="flex w-full flex-col gap-2.5 text-sm leading-relaxed text-muted-foreground">
              {STEPS.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>

      <section aria-labelledby="wa-safety" className="flex flex-col gap-4 border-t border-border pt-5">
        <h3 id="wa-safety" className="text-sm font-semibold">
          إعدادات الأمان
        </h3>

        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium">تأخير عشوائي بين الإضافات</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              يقلل خطر الحظر بجعل الإضافة أقرب لسلوك الإنسان.
            </p>
          </div>
          <Switch
            label="تأخير عشوائي بين الإضافات"
            checked={settings.randomDelay}
            onChange={(randomDelay) => onSettingsChange({ ...settings, randomDelay })}
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <label htmlFor="daily-limit" className="min-w-0">
            <span className="block text-sm font-medium">الحد الأقصى اليومي</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
              عدد المشاركين الذين تتم إضافتهم يومياً.
            </span>
          </label>
          <input
            id="daily-limit"
            type="number"
            inputMode="numeric"
            min={1}
            max={200}
            value={settings.dailyLimit}
            onChange={(e) => {
              const n = Number(e.target.value)
              onSettingsChange({
                ...settings,
                dailyLimit: Number.isFinite(n) ? Math.min(200, Math.max(1, Math.round(n))) : 1,
              })
            }}
            className="h-10 w-20 rounded-lg border border-border bg-card px-3 text-center text-sm tabular-nums"
          />
        </div>
      </section>
    </div>
  )
}
