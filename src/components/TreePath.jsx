import { Fragment } from 'react'
import { describeStep, formatNumber } from '../ui/labels.js'

export default function TreePath({ tree }) {
  const percent = Math.round(tree.proba * 100)
  const leafClass = percent >= 50 ? 'border-danger text-danger' : 'border-ok text-ok'

  return (
    <section>
      <h2 className="font-semibold">Modelin karar yolu</h2>
      <ol className="mt-3 flex flex-wrap items-center gap-2.5 text-sm">
        {tree.path.map((step, i) => (
          <Fragment key={i}>
            <li className="rounded-md bg-soft px-2.5 py-1.5 font-mono text-xs">{describeStep(step)}</li>
            <li aria-hidden="true" className="text-mute">
              →
            </li>
          </Fragment>
        ))}
        <li className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold ${leafClass}`}>Phishing olasılığı %{percent}</li>
      </ol>
      <p className="mt-2.5 text-sm text-mute">Eğitimde aynı yaprağa {formatNumber(tree.samples)} URL düştü.</p>
    </section>
  )
}
