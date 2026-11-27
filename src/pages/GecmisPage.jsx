import PageHeader from '../components/PageHeader.jsx'
import Placeholder from '../components/Placeholder.jsx'

export default function GecmisPage() {
  return (
    <>
      <PageHeader
        title="Geçmiş"
        description="Analizler bu tarayıcıda saklanır. Linklerdeki parametre değerleri kaydedilmeden önce gizlenir."
      />
      <Placeholder
        items={['Alan adına göre arama', 'Sonuca göre filtre', 'Analiz tablosu ve silme', 'CSV indirme ve geçmişi temizleme']}
      />
    </>
  )
}
