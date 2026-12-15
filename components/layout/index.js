import cn from 'classnames'

import Header from './header'
import Navigation from './navigation'
import Footer from './footer'

import styles from './layout.module.css'

const Layout = ({ rail, children }) => (
  <div className={styles.shell}>
    <a href="#main" className="skip-link">
      Skip to content
    </a>
    <Header />
    <div className={cn(styles.container, rail && styles.withRail)}>
      <aside className={styles.sidebar}>
        <Navigation />
      </aside>
      <main id="main" className={styles.main} tabIndex={-1}>
        {children}
      </main>
      {rail && (
        <aside className={styles.rail} aria-label="Related">
          {rail}
        </aside>
      )}
    </div>
    <Footer />
  </div>
)

export default Layout
