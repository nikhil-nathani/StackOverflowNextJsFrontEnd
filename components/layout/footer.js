import { ArrowUpRight } from 'lucide-react'

import SiteConfig from '../../site.config'

import styles from './footer.module.css'

const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <p>
        <span className={styles.brand}>heap</span> is a Stack Overflow-style
        Q&amp;A front end, built with Next.js and React.
      </p>
      <a href={SiteConfig.repoUrl} className={styles.link}>
        Source on GitHub
        <ArrowUpRight aria-hidden="true" />
      </a>
    </div>
  </footer>
)

export default Footer
