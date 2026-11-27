import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import AnalizPage from './pages/AnalizPage.jsx'
import GecmisPage from './pages/GecmisPage.jsx'
import IstatistikPage from './pages/IstatistikPage.jsx'
import NasilCalisirPage from './pages/NasilCalisirPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <Routes>
      {/* Layout üst menüyü çizer, sayfalar onun içindeki <Outlet /> alanına yerleşir */}
      <Route element={<Layout />}>
        <Route index element={<AnalizPage />} />
        <Route path="gecmis" element={<GecmisPage />} />
        <Route path="istatistik" element={<IstatistikPage />} />
        <Route path="nasil-calisir" element={<NasilCalisirPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
