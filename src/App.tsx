import { useEffect, useRef, useState } from 'react'
import { Haptics } from '@capacitor/haptics'
import { KeepAwake } from '@capacitor-community/keep-awake'
import Mannequin from './Mannequin'
import { EXERCISES, Exercise, FOCUS, Focus } from './exercises'
import { Data, DEFAULT, Step, load, save, schedule, buildSession, nextFocus, thisWeek, streak, nextReminder } from './logic'

const HowTo = ({ ex }: { ex: Exercise }) => <dl>
  {[['Posture', ex.how], ['À éviter', ex.avoid], ['Respiration', ex.breath], ['Plus facile', ex.easier], ['Plus dur', ex.harder]]
    .map(([t, v]) => <div key={t}><dt>{t}</dt><dd>{v}</dd></div>)}
</dl>

let audio: AudioContext | undefined
function signal(d: Data) {
  if (d.vibrate) Haptics.vibrate({ duration: 400 }).catch(() => {})
  if (!d.sound) return
  audio ??= new AudioContext(); const o = audio.createOscillator()
  o.frequency.value = 880; o.connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.25)
}

function Player({ steps, data, quit, finish }: { steps: Step[]; data: Data; quit: () => void; finish: () => void }) {
  const [i, setI] = useState(0)
  const [resting, setResting] = useState(false)
  const [paused, setPaused] = useState(false)
  const [left, setLeft] = useState(0)
  const remaining = useRef(0)
  const s = steps[i]
  const timed = resting || s.ex.timed
  const next = () => {
    setPaused(false)
    if (resting) { setResting(false); setI(i + 1) }
    else if (i === steps.length - 1) finish()
    else setResting(true)
  }
  useEffect(() => { KeepAwake.keepAwake().catch(() => {}); return () => { KeepAwake.allowSleep().catch(() => {}) } }, [])
  useEffect(() => { remaining.current = (resting ? s.rest : s.amount) * 1000; setLeft(Math.ceil(remaining.current / 1000)) }, [i, resting])
  useEffect(() => {
    if (paused || !timed) return
    const end = Date.now() + remaining.current
    const t = setInterval(() => {
      remaining.current = end - Date.now()
      setLeft(Math.max(0, Math.ceil(remaining.current / 1000)))
      if (remaining.current <= 0) { clearInterval(t); signal(data); next() }
    }, 200)
    return () => clearInterval(t)
  }, [i, resting, paused])
  const shown = resting ? steps[i + 1] : s
  return <main>
    <progress value={i} max={steps.length} />
    <h1>{resting ? 'Repos' : s.ex.name}</h1>
    <p>{resting ? `Ensuite : ${shown.ex.name} ${shown.label}` : s.label}</p>
    <Mannequin name={shown.ex.name} mirror={shown.label === 'côté droit'} paused={paused} />
    <div className="board" aria-live="off">{timed ? left : s.amount}<small>{timed ? 'secondes' : 'répétitions'}</small></div>
    {timed
      ? <button className="go" onClick={() => setPaused(!paused)}>{paused ? 'Reprendre' : 'Pause'}</button>
      : <button className="go" onClick={next}>Série faite</button>}
    <div className="row"><button onClick={next}>Passer</button><button onClick={finish}>Terminer</button><button onClick={quit}>Abandonner</button></div>
    <details key={shown.ex.name}><summary>Comment faire</summary><HowTo ex={shown.ex} /></details>
  </main>
}

function Item({ ex }: { ex: Exercise }) {
  const [open, setOpen] = useState(false)
  return <details onToggle={e => setOpen(e.currentTarget.open)}><summary>{ex.name}<small>{FOCUS[ex.focus]}</small></summary>
    {open && <><Mannequin name={ex.name} /><HowTo ex={ex} /></>}</details>
}

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
function Settings({ data, set }: { data: Data; set: (p: Partial<Data>) => void }) {
  return <>
    <h2>Jours d'entraînement</h2>
    <div className="row">{[1, 2, 3, 4, 5, 6, 0].map(n => <button key={n} aria-pressed={data.days.includes(n)}
      onClick={() => set({ days: data.days.includes(n) ? data.days.filter(x => x !== n) : [...data.days, n] })}>{DAYS[n]}</button>)}</div>
    <h2>Durée</h2>
    <div className="row">{[15, 20, 30, 45].map(n => <button key={n} aria-pressed={data.duration === n} onClick={() => set({ duration: n })}>{n} min</button>)}</div>
    <h2>Niveau</h2>
    <div className="row">{['Débutant', 'Intermédiaire', 'Piste'].map((n, l) => <button key={n} aria-pressed={data.level === l} onClick={() => set({ level: l as Data['level'] })}>{n}</button>)}</div>
    <h2>Heure du rappel</h2>
    <input type="time" value={data.time} onChange={e => e.target.value && set({ time: e.target.value })} />
  </>
}

export default function App() {
  const [data, setData] = useState<Data>()
  const [tab, setTab] = useState<'home' | 'lib' | 'set'>('home')
  const [filter, setFilter] = useState<Focus | 'all'>('all')
  const [session, setSession] = useState<Step[]>()
  const [notif, setNotif] = useState(true)
  const [dump, setDump] = useState('')
  useEffect(() => { load().then(d => { setData(d); if (d.ready) schedule(d).then(setNotif) }) }, [])
  if (!data) return null
  const set = (p: Partial<Data>) => { const d = { ...data, ...p }; setData(d); save(d) }
  const apply = (p: Partial<Data> = {}) => { set(p); schedule({ ...data, ...p }).then(setNotif) }

  if (!data.ready) return <main><h1>Préparez votre saison</h1><Settings data={data} set={set} />
    <button className="go" disabled={!data.days.length} onClick={() => apply({ ready: true })}>Commencer</button></main>
  if (session) return <Player steps={session} data={data} quit={() => setSession(undefined)}
    finish={() => { set({ done: [...data.done, new Date().toISOString()] }); setSession(undefined) }} />

  const focus = nextFocus(data)
  return <main>
    {tab === 'home' && <>
      <header><h1>MotoFit Home</h1><p>Prêt pour la piste ?</p></header>
      <section className="card hero">
        <p>Séance du jour, environ {data.duration} min</p>
        <h2>{FOCUS[focus]}</h2>
        <button className="go" onClick={() => setSession(buildSession(data, focus))}>Démarrer la séance</button>
      </section>
      <section className="card">
        <h2>{thisWeek(data)} sur {data.days.length} séances cette semaine</h2>
        <div className="dots">{data.days.map((d, n) => <i key={d} className={n < thisWeek(data) ? 'on' : ''} />)}</div>
        <p>Semaines réussies d'affilée : {streak(data)}<br />Prochain rappel : {notif ? nextReminder(data) : 'notifications désactivées'}</p>
      </section>
      <h2>Autre séance</h2>
      <div className="row">{(['core', 'legs', 'grip'] as const).filter(f => f !== focus).map(f =>
        <button key={f} onClick={() => setSession(buildSession(data, f))}>{FOCUS[f]}</button>)}</div>
    </>}
    {tab === 'lib' && <>
      <h1>Exercices</h1>
      <div className="row">{(['all', 'core', 'legs', 'grip', 'neck'] as const).map(f =>
        <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f === 'all' ? 'Tous' : FOCUS[f]}</button>)}</div>
      {EXERCISES.filter(e => filter === 'all' || e.focus === filter).map(e => <Item key={e.name} ex={e} />)}
    </>}
    {tab === 'set' && <>
      <h1>Réglages</h1>
      <p>Version 1.0.1</p>
      <Settings data={data} set={set} />
      <h2>Minuteur</h2>
      <div className="row"><button aria-pressed={data.sound} onClick={() => set({ sound: !data.sound })}>Son</button>
        <button aria-pressed={data.vibrate} onClick={() => set({ vibrate: !data.vibrate })}>Vibration</button></div>
      <button className="go" onClick={() => apply()}>Enregistrer les rappels</button>
      {!notif && <p>Autorisez les notifications dans les paramètres Android de l'application.</p>}
      <div className="row"><button onClick={() => setDump(JSON.stringify(data))}>Exporter les données</button>
        <button onClick={() => { if (confirm('Effacer toutes les données ?')) { setData(DEFAULT); save(DEFAULT); schedule({ ...DEFAULT, days: [] }) } }}>Réinitialiser</button></div>
      {dump && <textarea readOnly rows={5} value={dump} onFocus={e => e.target.select()} />}
    </>}
    <nav>{([['home', 'Accueil'], ['lib', 'Exercices'], ['set', 'Réglages']] as const).map(([k, l]) =>
      <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</nav>
  </main>
}
