import PageHeader from '../components/PageHeader.jsx'
import Placeholder from '../components/Placeholder.jsx'

export default function NasilCalisirPage() {
  return (
    <>
      <PageHeader
        title="Nasıl çalışır?"
        description="PhishScope bir linki açmadan, yalnızca yazılışına bakarak üç katmanda değerlendirir."
      />
      <Placeholder
        items={['Kara liste, kurallar ve model katmanları', 'Kural tablosu', 'Gizlilik ve sınırlar']}
      />
    </>
  )
}
