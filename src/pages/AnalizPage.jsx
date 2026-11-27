import PageHeader from '../components/PageHeader.jsx'
import Placeholder from '../components/Placeholder.jsx'

export default function AnalizPage() {
  return (
    <>
      <PageHeader
        title="Bu link güvenli mi?"
        description="Şüphelendiğin bağlantıyı yapıştır. Analiz tamamen tarayıcında yapılır, link hiçbir sunucuya gönderilmez."
      />
      <Placeholder
        items={[
          'URL giriş kutusu ve doğrulama (şemasız adresler reddedilir)',
          'Risk göstergesi, kural ve model skorları',
          'Bulgular listesi',
          'Karar ağacının izlediği yol',
        ]}
      />
    </>
  )
}
