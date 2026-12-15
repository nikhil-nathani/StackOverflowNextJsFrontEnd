import { useMemo, useState } from 'react'
import Head from 'next/head'
import Router from 'next/router'
import NProgress from 'nprogress'
import { Geist, Geist_Mono, Newsreader } from 'next/font/google'

import ModalContext from '../store/modal'
import { AuthProvider } from '../store/auth'
import { FetchProvider } from '../store/fetch'
import { TagProvider } from '../store/tag'

import Modal from '../components/modal'
import AuthForms from '../components/authForm'

import '../styles/variables.css'
import '../styles/nprogress.css'
import '../styles/app.css'

const sans = Geist({ subsets: ['latin'] })
const mono = Geist_Mono({ subsets: ['latin'] })
const serif = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz']
})

NProgress.configure({ showSpinner: false })
Router.events.on('routeChangeStart', () => NProgress.start())
Router.events.on('routeChangeComplete', () => NProgress.done())
Router.events.on('routeChangeError', () => NProgress.done())

function MyApp({ Component, pageProps }) {
  const [authScreen, setAuthScreen] = useState(null)

  const modal = useMemo(
    () => ({
      openAuth: (screen = 'login') => setAuthScreen(screen),
      closeAuth: () => setAuthScreen(null)
    }),
    []
  )

  return (
    <ModalContext.Provider value={modal}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <style jsx global>{`
        :root {
          --font-sans: ${sans.style.fontFamily};
          --font-mono: ${mono.style.fontFamily};
          --font-serif: ${serif.style.fontFamily};
        }
      `}</style>
      <AuthProvider>
        <FetchProvider>
          <TagProvider>
            <Component {...pageProps} />
            <Modal
              open={Boolean(authScreen)}
              onClose={modal.closeAuth}
              labelledBy="auth-title"
            >
              {authScreen && <AuthForms screen={authScreen} />}
            </Modal>
          </TagProvider>
        </FetchProvider>
      </AuthProvider>
    </ModalContext.Provider>
  )
}

export default MyApp
