import PageHeader from '../components/PageHeader.jsx'
import Placeholder from '../components/Placeholder.jsx'

export default function IstatistikPage() {
  return (
    <>
      <PageHeader title="İstatistikler" />
      <Placeholder
        items={['Toplam, phishing, şüpheli ve güvenli sayıları', 'Son 7 günün grafiği', 'En sık tetiklenen kurallar']}
      />
    </>
  )
}
