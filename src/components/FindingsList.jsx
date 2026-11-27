import { SEVERITY_META } from '../ui/labels.js'
import { Badge, Card } from './ui.jsx'

export default function FindingsList({ findings, url }) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="font-medium">Bulgular</h2>
        {/* URL bilerek düz metin olarak gösteriliyor, tıklanabilir link YAPILMAMALI */}
        <span className="min-w-0 truncate font-mono text-xs text-slate-500" title={url}>
          {url}
        </span>
      </div>
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {findings.map((f) => (
          <li key={f.id + f.detail} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">{f.title}</p>
              <p className="break-words text-sm text-slate-500 dark:text-slate-400">{f.detail}</p>
            </div>
            <Badge className={SEVERITY_META[f.severity].badge}>{SEVERITY_META[f.severity].label}</Badge>
          </li>
        ))}
      </ul>
    </Card>
  )
}
