import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import '@fontsource/great-vibes/latin-400.css'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/montserrat'
import { SiteLayout } from './components/SiteLayout'
import { HomePage } from './pages/HomePage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="our-story" element={<PlaceholderPage title="Our Story" message="Our story will be shared here soon." />} />
          <Route path="rsvp" element={<PlaceholderPage title="RSVP" message="RSVPs will open once invitations are ready." />} />
          <Route path="registry" element={<PlaceholderPage title="Registry" message="Registry details will be shared here soon." />} />
          <Route path="*" element={<PlaceholderPage title="Page unavailable" message="We couldn’t find the page you requested." />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
