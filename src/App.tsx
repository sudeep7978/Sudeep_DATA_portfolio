import { AnimatePresence } from 'framer-motion'
import { useCallback, useState } from 'react'
import { Capabilities, Skills } from './components/Capabilities'
import { Credentials, Experience } from './components/Career'
import { Contact, Footer } from './components/Contact'
import CursorGlow from './components/CursorGlow'
import Hero from './components/Hero'
import Impact from './components/impact/Impact'
import Loader from './components/Loader'
import Navbar from './components/Navbar'
import Pipeline from './components/Pipeline'
import Terminal from './components/Terminal'

export default function App() {
  const [loading, setLoading] = useState(true)
  const done = useCallback(() => setLoading(false), [])

  return (
    <>
      <AnimatePresence>{loading && <Loader onDone={done} />}</AnimatePresence>
      <CursorGlow />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <Impact />
        <Pipeline />
        <Capabilities />
        <Skills />
        <Terminal />
        <Experience />
        <Credentials />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
