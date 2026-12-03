import { useState } from 'react'
import { MAX_URL_LENGTH } from '../engine/validate.js'
import { linkClass } from './ui.jsx'

// Denemek için örnek linkler. Bunlar yalnızca metin olarak analiz edilir, hiçbiri açılmaz.
const EXAMPLES = [
  { label: 'Marka taklidi', url: 'http://paypa1-secure.login-verify.xyz/hesap?email=ali@ornek.com' },
  { label: 'Kara listede', url: 'https://www.instagram-real.blogspot.com/' },
  { label: 'Güvenli', url: 'https://github.com/login' },
]

export default function UrlForm({ onAnalyze, error, onInputChange }) {
  const [value, setValue] = useState('')

  const submit = (e) => {
    e.preventDefault()
    onAnalyze(value)
  }

  // Örnekler yalnızca denemek için: sonuç gösterilir ama geçmişe kaydedilmez
  const tryExample = (url) => {
    setValue(url)
    onAnalyze(url, { example: true })
  }

  return (
    <div>
      <form onSubmit={submit} noValidate>
        <label htmlFor="url-input" className="sr-only">
          URL
        </label>
        <div
          className={`flex overflow-hidden rounded-xl border bg-paper focus-within:ring-4 ${
            error ? 'border-danger focus-within:ring-danger/15' : 'border-ink focus-within:ring-ink/10'
          }`}
        >
          <input
            id="url-input"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            maxLength={MAX_URL_LENGTH + 100}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              onInputChange()
            }}
            placeholder="https://ornek.com/giris"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'url-error' : undefined}
            className="min-w-0 flex-1 bg-transparent px-4 py-4 font-mono text-base outline-none placeholder:text-mute/70 focus-visible:outline-none"
          />
          <button type="submit" className="shrink-0 bg-ink px-4 text-[15px] font-semibold text-paper hover:opacity-90 sm:px-7">
            Analiz et
          </button>
        </div>
        {error && (
          <p id="url-error" role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        )}
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-mute">
        <span>Örnek dene:</span>
        {EXAMPLES.map((ex) => (
          <button key={ex.label} type="button" onClick={() => tryExample(ex.url)} className={linkClass}>
            {ex.label}
          </button>
        ))}
      </div>
    </div>
  )
}
