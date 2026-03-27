import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { LandingPage } from './pages/LandingPage'
import { SearchPage } from './pages/SearchPage'
import { DetailPage } from './pages/DetailPage'
import { BookmarksPage } from './pages/BookmarksPage'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/daycare/:id" element={<DetailPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
