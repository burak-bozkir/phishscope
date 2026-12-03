import { urlAnatomy } from '../ui/urlAnatomy.js'
import { SEVERITY_META } from '../ui/labels.js'

const UNDERLINE = { high: 'border-danger', medium: 'border-warn', low: 'border-mute' }

// URL'yi parçalarına ayırıp bulgu olan parçanın altını çizer.
// Geniş ekranda parçalar yan yana (URL okunur), telefonda alt alta liste olur.
// URL bilerek düz metin olarak gösterilir, tıklanabilir link YAPILMAMALI.
export default function UrlAnatomy({ url, findings }) {
  const parts = urlAnatomy(url, findings)
  const flagged = parts.some((p) => p.notes.length)

  return (
    <section className="border-t border-ink pt-6">
      <p className="mb-5 text-sm text-mute">
        {flagged ? 'Adresin parçaları. Çizgi, bulgu olan yeri gösterir.' : 'Adresin parçaları. İşaretlenen bir yer yok.'}
      </p>
      <ol className="font-mono text-[15px] sm:flex sm:flex-wrap sm:items-start sm:gap-x-3 sm:gap-y-5 sm:text-[clamp(1.05rem,2.3vw,1.75rem)] sm:tracking-tight">
        {parts.map((p, i) => {
          const severity = p.severity
          const label = p.notes.length ? p.notes.join(', ') : p.caption
          return (
            <li
              key={i}
              className={`flex justify-between gap-4 border-b py-2.5 sm:block sm:max-w-full sm:py-0 sm:pb-1.5 ${
                severity ? `border-b-2 ${UNDERLINE[severity]}` : p.caption ? 'border-line' : 'border-transparent'
              }`}
            >
              <span className="break-all">{p.text}</span>
              {label && (
                <span
                  className={`max-w-[50%] self-center text-right font-sans text-xs tracking-normal sm:mt-1.5 sm:block sm:max-w-56 sm:text-left ${
                    severity ? `font-medium ${SEVERITY_META[severity].text}` : 'text-mute'
                  }`}
                >
                  {label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
