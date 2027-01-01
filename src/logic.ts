import { Preferences } from '@capacitor/preferences'
import { LocalNotifications } from '@capacitor/local-notifications'
import { EXERCISES, Exercise, Focus } from './exercises'

export type Data = { ready: boolean; days: number[]; duration: number; level: 0 | 1 | 2; time: string; sound: boolean; vibrate: boolean; done: string[] }
export const DEFAULT: Data = { ready: false, days: [1, 3, 5], duration: 30, level: 0, time: '18:30', sound: true, vibrate: true, done: [] }
export const load = async (): Promise<Data> => {
  const { value } = await Preferences.get({ key: 'data' })
  return value ? { ...DEFAULT, ...JSON.parse(value) } : DEFAULT
}
export const save = (d: Data) => Preferences.set({ key: 'data', value: JSON.stringify(d) })

export const nextFocus = (d: Data): Focus => (['core', 'legs', 'grip'] as const)[d.done.length % 3]
export type Step = { ex: Exercise; amount: number; rest: number; label: string }
export function buildSession(d: Data, focus: Focus): Step[] {
  const k = [0.7, 1, 1.3][d.level], rest = [40, 30, 20][d.level]
  const step = (ex: Exercise, side: string): Step => ({ ex, amount: Math.round(ex.value * k), rest, label: side })
  const expand = (e: Exercise) => e.side ? [step(e, 'côté gauche'), step(e, 'côté droit')] : [step(e, '')]
  const cost = (s: Step) => (s.ex.timed ? s.amount : s.amount * 3) + s.rest
  const mob = EXERCISES.filter(e => e.focus === 'neck')
  const main = EXERCISES.filter(e => e.focus === focus)
  const start = expand(mob[1]), end = [...expand(mob[0]), ...expand(mob[2])]
  let total = [...start, ...end].reduce((a, s) => a + cost(s), 0)
  const body: Step[] = []
  for (let i = d.done.length; total < d.duration * 60; i++) {
    const block = expand(main[i % main.length])
    body.push(...block); total += block.reduce((a, s) => a + cost(s), 0)
  }
  return [...start, ...body, ...end]
}

const monday = (t: Date) => { const m = new Date(t); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() - (m.getDay() + 6) % 7); return m }
export const thisWeek = (d: Data) => d.done.filter(x => new Date(x) >= monday(new Date())).length
export function streak(d: Data) {
  let n = 0; const m = monday(new Date())
  for (let w = 0; ; w++) {
    const a = new Date(m); a.setDate(a.getDate() - 7 * w)
    const b = new Date(a); b.setDate(b.getDate() + 7)
    const ok = d.done.filter(x => new Date(x) >= a && new Date(x) < b).length >= d.days.length
    if (ok) n++; else if (w > 0) return n
  }
}
export function nextReminder(d: Data) {
  const [h, m] = d.time.split(':').map(Number)
  for (let i = 0; i < 8; i++) {
    const t = new Date(); t.setDate(t.getDate() + i); t.setHours(h, m, 0, 0)
    if (d.days.includes(t.getDay()) && t > new Date()) return t.toLocaleDateString('fr-FR', { weekday: 'long' }) + ' à ' + d.time
  }
  return 'aucun'
}
export async function schedule(d: Data): Promise<boolean> {
  try {
    await LocalNotifications.cancel({ notifications: [1, 2, 3, 4, 5, 6, 7].map(id => ({ id })) })
    if ((await LocalNotifications.requestPermissions()).display !== 'granted') return false
    const [hour, minute] = d.time.split(':').map(Number)
    await LocalNotifications.schedule({ notifications: d.days.map(day => ({
      id: day + 1, title: 'MotoFit Home', body: `Séance de ${d.duration} min : en piste !`,
      schedule: { on: { weekday: day + 1, hour, minute }, allowWhileIdle: true } })) })
    return true
  } catch { return false }
}
