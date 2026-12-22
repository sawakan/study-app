import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AiPage } from './pages/AiPage'
import { Calc } from './pages/Calc'
import { Cards } from './pages/Cards'
import { Custom } from './pages/Custom'
import { ExamInfo } from './pages/ExamInfo'
import { Glossary } from './pages/Glossary'
import { Home, Menu } from './pages/Home'
import { Listen } from './pages/Listen'
import { Listening } from './pages/Listening'
import { Mock } from './pages/Mock'
import { PassagePage } from './pages/PassagePage'
import { Quick } from './pages/Quick'
import { Quiz } from './pages/Quiz'
import { SettingsPage } from './pages/SettingsPage'
import { SqlPage } from './pages/SqlPage'
import { Stats } from './pages/Stats'
import { AppProvider, useApp } from './state'

function Routed() {
  const { ready } = useApp()
  if (!ready) return <div className="loading">読み込み中…</div>
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="cards" element={<Cards />} />
          <Route path="quiz" element={<Quiz />} />
          <Route path="passage" element={<PassagePage />} />
          <Route path="mock" element={<Mock />} />
          <Route path="exam" element={<ExamInfo />} />
          <Route path="quick" element={<Quick />} />
          <Route path="stats" element={<Stats />} />
          <Route path="glossary" element={<Glossary />} />
          <Route path="sql" element={<SqlPage />} />
          <Route path="calc" element={<Calc />} />
          <Route path="ai" element={<AiPage />} />
          <Route path="listen" element={<Listen />} />
          <Route path="listening" element={<Listening />} />
          <Route path="custom" element={<Custom />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="menu" element={<Menu />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Routed />
    </AppProvider>
  )
}
