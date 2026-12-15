import { useContext, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { LogOut, Menu, Search, X } from 'lucide-react'

import useComponentVisible from '../../hooks/useComponentVisible'
import ModalContext from '../../store/modal'
import { AuthContext } from '../../store/auth'

import Button from '../button'
import Avatar from '../avatar'
import { Logo } from '../icons'
import Navigation from './navigation'
import DemoBadge from './demo-badge'
import ThemeToggle from './theme-toggle'

import styles from './header.module.css'

const SearchForm = ({ id, inputRef, className }) => {
  const router = useRouter()
  const q = typeof router.query.q === 'string' ? router.query.q : ''

  const submit = (event) => {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('q').trim()
    router.push({ pathname: '/', query: value ? { q: value } : {} })
  }

  return (
    <form role="search" className={className} onSubmit={submit}>
      <label htmlFor={id} className="visually-hidden">
        Search questions
      </label>
      <Search className={styles.searchIcon} aria-hidden="true" />
      <input
        key={q}
        ref={inputRef}
        id={id}
        name="q"
        type="search"
        defaultValue={q}
        placeholder="Search questions"
        className={styles.searchInput}
        autoComplete="off"
      />
      <kbd className={styles.kbd} aria-hidden="true">
        /
      </kbd>
    </form>
  )
}

const Header = () => {
  const { openAuth } = useContext(ModalContext)
  const { isAuthenticated, authState, logout } = useContext(AuthContext)
  const {
    ref,
    toggleRef,
    isComponentVisible: menuOpen,
    setIsComponentVisible: setMenuOpen
  } = useComponentVisible(false)
  const searchRef = useRef(null)
  const router = useRouter()

  useEffect(() => {
    const close = () => setMenuOpen(false)
    router.events.on('routeChangeStart', close)
    return () => router.events.off('routeChangeStart', close)
  }, [router.events, setMenuOpen])

  useEffect(() => {
    const onKey = (event) => {
      const tag = event.target.tagName
      if (event.key !== '/' || ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag))
        return
      if (event.target.isContentEditable || !searchRef.current?.offsetParent)
        return
      event.preventDefault()
      searchRef.current.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const user = isAuthenticated() ? authState.userInfo : null

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div ref={toggleRef} className={styles.menuToggle}>
          <Button
            variant="ghost"
            icon
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>

        <Link href="/" className={styles.brand} aria-label="Heap, home">
          <Logo size={26} />
          <span className={styles.wordmark}>heap</span>
        </Link>

        <SearchForm
          id="site-search"
          inputRef={searchRef}
          className={styles.search}
        />

        <div className={styles.actions}>
          <DemoBadge />
          <ThemeToggle />
          {user ? (
            <>
              <Link href={`/users/${user.username}`} className={styles.user}>
                <Avatar username={user.username} size="sm" />
                <span className={styles.userName}>{user.username}</span>
              </Link>
              <Button
                variant="ghost"
                icon
                aria-label="Log out"
                title="Log out"
                onClick={logout}
              >
                <LogOut aria-hidden="true" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => openAuth('login')}>
                Log in
              </Button>
              <Button
                variant="primary"
                className={styles.signup}
                onClick={() => openAuth('signup')}
              >
                Sign up
              </Button>
            </>
          )}
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-menu" ref={ref} className={styles.sheet}>
          <SearchForm id="mobile-search" className={styles.sheetSearch} />
          <Navigation />
        </div>
      )}
    </header>
  )
}

export default Header
