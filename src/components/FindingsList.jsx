import { SEVERITY } from '../engine/rules.js'
import { SEVERITY_META } from '../ui/labels.js'
import { Badge } from './ui.jsx'

export default function FindingsList({ findings }) {
  const riskCount = findings.filter((f) => f.severity !== SEVERITY.INFO).length

  return (
    <section>
      <h2 className="mb-3 font-semibold">{riskCount ? `${riskCount} bulgu` : 'Bulgular'}</h2>
      <ul className="border-t border-ink">
        {findings.map((f) => (
          <li key={f.id + f.detail} className="grid grid-cols-[minmax(0,1fr)_auto_2.5rem] items-baseline gap-x-4 border-b border-line py-3.5">
            <div className="min-w-0">
              <p className="font-medium">{f.title}</p>
              <p className="break-words text-sm text-mute">{f.detail}</p>
            </div>
            <Badge className={SEVERITY_META[f.severity].text}>{SEVERITY_META[f.severity].label}</Badge>
            <span className="text-right text-sm text-mute tabular-nums">{f.points ? `+${f.points}` : ''}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
