export type ParticipantStatus = 'added' | 'pending' | 'failed'
export type Gender = 'men' | 'women'
export type StatusFilter = 'all' | ParticipantStatus

export interface Participant {
  id: string
  name: string
  phone: string
  gender: Gender
  status: ParticipantStatus
}

export interface Course {
  id: string
  name: string
  webhookUrl: string
  menGroup: string
  womenGroup: string
  participants: Participant[]
}

export const STATUS_LABELS: Record<ParticipantStatus, string> = {
  added: 'تمت الإضافة',
  pending: 'في الانتظار',
  failed: 'لم تتم الإضافة',
}

export const GENDER_LABELS: Record<Gender, string> = {
  men: 'رجال',
  women: 'نساء',
}

export const AVAILABLE_GROUPS = [
  'قروب الرجال - الدفعة الأولى',
  'قروب الرجال - الدفعة الثانية',
  'قروب المتدربين الرجال',
  'قروب النساء - الدفعة الأولى',
  'قروب النساء - الدفعة الثانية',
  'قروب المتدربات',
]

export function formatPhone(raw: string) {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('966') && digits.length === 12) {
    return `+966 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`
  }
  return `+${digits}`
}

type Seed = [string, string, Gender, ParticipantStatus]

function build(prefix: string, seeds: Seed[]): Participant[] {
  return seeds.map(([name, phone, gender, status], i) => ({
    id: `${prefix}-${i + 1}`,
    name,
    phone,
    gender,
    status,
  }))
}

export const INITIAL_COURSES: Course[] = [
  {
    id: 'crs_8f3a21',
    name: 'دورة تصميم الواجهات',
    webhookUrl: 'https://registrations.example.app/api/webhooks/forms/crs_8f3a21',
    menGroup: 'قروب الرجال - الدفعة الأولى',
    womenGroup: 'قروب النساء - الدفعة الأولى',
    participants: build('ui', [
      ['عبدالله محمد القحطاني', '966501234567', 'men', 'added'],
      ['نورة سعد العتيبي', '966555019823', 'women', 'added'],
      ['فهد ناصر الدوسري', '966538842210', 'men', 'pending'],
      ['ريم خالد الشمري', '966564107755', 'women', 'failed'],
      ['سلمان إبراهيم الحربي', '966509931146', 'men', 'added'],
      ['لمى عبدالرحمن الزهراني', '966544620098', 'women', 'pending'],
      ['يوسف عادل المطيري', '966533308841', 'men', 'failed'],
      ['هند فيصل السبيعي', '966581276403', 'women', 'added'],
      ['ماجد أحمد الغامدي', '966507715529', 'men', 'added'],
      ['أمل سليمان البقمي', '966552280317', 'women', 'added'],
    ]),
  },
  {
    id: 'crs_2c91de',
    name: 'دورة أساسيات البرمجة',
    webhookUrl: 'https://registrations.example.app/api/webhooks/forms/crs_2c91de',
    menGroup: 'قروب الرجال - الدفعة الثانية',
    womenGroup: 'قروب النساء - الدفعة الثانية',
    participants: build('dev', [
      ['خالد عمر الشهري', '966503327781', 'men', 'added'],
      ['سارة يوسف العمري', '966567741209', 'women', 'added'],
      ['بدر صالح العنزي', '966541198632', 'men', 'pending'],
      ['مها حسن الجهني', '966559084417', 'women', 'pending'],
      ['تركي مشعل الرشيد', '966530265590', 'men', 'added'],
      ['غادة وليد الحازمي', '966582913376', 'women', 'failed'],
    ]),
  },
  {
    id: 'crs_71b0f4',
    name: 'دورة التسويق الرقمي',
    webhookUrl: 'https://registrations.example.app/api/webhooks/forms/crs_71b0f4',
    menGroup: 'قروب المتدربين الرجال',
    womenGroup: 'قروب المتدربات',
    participants: build('mkt', [
      ['عمر طارق السلمي', '966506674412', 'men', 'added'],
      ['جود محمد القرني', '966551930285', 'women', 'added'],
      ['زياد منصور العسيري', '966539047718', 'men', 'added'],
      ['دانة بندر الفهد', '966568852043', 'women', 'added'],
    ]),
  },
]

export function courseStats(course: Course) {
  const stats = { total: course.participants.length, added: 0, pending: 0, failed: 0 }
  for (const p of course.participants) stats[p.status] += 1
  return stats
}
