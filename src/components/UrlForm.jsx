import { useState } from 'react'
import { MAX_URL_LENGTH } from '../engine/validate.js'
import { Card } from './ui.jsx'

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
    <Card>
      <form onSubmit={submit} noValidate>
        <label htmlFor="url-input" className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-400">
          URL
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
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
            className={`flex-1 rounded-lg border bg-white px-3 py-2.5 font-mono text-sm outline-none focus:ring-2 dark:bg-slate-950 ${
              error
                ? 'border-red-500 focus:ring-red-500/20'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
            }`}
          />
          <button type="submit" className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">
            Analiz et
          </button>
        </div>
        {error && (
          <p id="url-error" role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span>Örnek dene:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex.label}
            type="button"
            onClick={() => tryExample(ex.url)}
            className="rounded-full border border-slate-300 px-3 py-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            {ex.label}
          </button>
        ))}
      </div>
    </Card>
  )
}
