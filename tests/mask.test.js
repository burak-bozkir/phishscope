import { describe, expect, it } from 'vitest'
import { maskUrl } from '../src/engine/mask.js'

describe('URL maskeleme', () => {
  it.each([
    ['https://ornek.com/', 'https://ornek.com/'],
    ['https://ornek.xyz/giris?email=ali@ornek.com&token=abc', 'https://ornek.xyz/giris?email=***&token=***'],
    ['https://ornek.com/?bos=&x=1', 'https://ornek.com/?bos=&x=***'],
    ['https://ornek.com/?gizli', 'https://ornek.com/?***'],
    ['http://kullanici:sifre@ornek.com:8080/a', 'http://***@ornek.com:8080/a'],
    ['https://ornek.com/sifirla/ali@ornek.com/onay', 'https://ornek.com/sifirla/***/onay'],
    ['https://ornek.com/sayfa#bolum', 'https://ornek.com/sayfa#bolum'],
    ['https://ornek.com/#access_token=abc&type=x', 'https://ornek.com/#access_token=***&type=***'],
    ['https://ornek.com/#ali@ornek.com', 'https://ornek.com/#***'],
  ])('%s', (input, expected) => {
    expect(maskUrl(input)).toBe(expected)
  })

  it('alan adı ve yol değişmeden kalır', () => {
    const url = 'https://alt.ornek.com.tr/a/b/c.html'
    expect(maskUrl(url)).toBe(url)
  })
})
