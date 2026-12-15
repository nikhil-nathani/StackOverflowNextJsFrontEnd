import { useContext, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'

import { AuthContext } from '../store/auth'

import AuthForms from '../components/authForm'
import ThemeToggle from '../components/layout/theme-toggle'
import DemoBadge from '../components/layout/demo-badge'
import { Logo } from '../components/icons'

import styles from '../styles/auth.module.css'

const POINTS = [
  [
    'Ask',
    'Post a question with code, and watch the preview render as you type.'
  ],
  ['Answer', 'Write answers in Markdown with highlighted code blocks.'],
  ['Vote', 'Up or down, so the most useful answer rises to the top.']
]

const AuthPage = () => {
  const { isAuthenticated } = useContext(AuthContext)
  const router = useRouter()
  const authenticated = isAuthenticated()

  useEffect(() => {
    if (authenticated) router.replace('/')
  }, [authenticated, router])

  return (
    <div className={styles.page}>
      <Head>
        <title>Log in · Heap</title>
      </Head>
      <header className={styles.top}>
        <Link href="/" className={styles.brand} aria-label="Heap, home">
          <Logo size={26} />
          <span>heap</span>
        </Link>
        <div className={styles.topActions}>
          <DemoBadge />
          <ThemeToggle />
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.pitch} aria-labelledby="pitch-title">
          <p className={styles.eyebrow}>Q&amp;A for working developers</p>
          <h1 id="pitch-title" className={styles.headline}>
            Ask the question you have been <span className="mark">stuck</span>{' '}
            on.
          </h1>
          <ol className={styles.points}>
            {POINTS.map(([title, text], i) => (
              <li key={title}>
                <span className={styles.num}>0{i + 1}</span>
                <div>
                  <p className={styles.pointTitle}>{title}</p>
                  <p className={styles.pointText}>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className={styles.card}>
          <AuthForms screen="login" headingLevel={2} />
        </div>
      </main>
    </div>
  )
}

export default AuthPage
