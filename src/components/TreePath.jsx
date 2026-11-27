import { Fragment } from 'react'
import { describeStep, formatNumber } from '../ui/labels.js'
import { Card } from './ui.jsx'

export default function TreePath({ tree }) {
  const percent = Math.round(tree.proba * 100)
  const leafClass =
    percent >= 50
      ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'

  return (
    <Card>
      <h2 className="mb-1 font-medium">Modelin karar yolu</h2>
      <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
        Karar ağacının bu URL için izlediği adımlar. Eğitimde aynı yaprağa {formatNumber(tree.samples)} URL düştü.
      </p>
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {tree.path.map((step, i) => (
          <Fragment key={i}>
            <li className="rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-xs dark:bg-slate-800">{describeStep(step)}</li>
            <li aria-hidden="true" className="text-slate-400">
              →
            </li>
          </Fragment>
        ))}
        <li className={`rounded-lg px-3 py-1.5 text-xs font-medium ${leafClass}`}>Phishing olasılığı %{percent}</li>
      </ol>
    </Card>
  )
}
