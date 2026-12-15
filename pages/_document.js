import { Html, Head, Main, NextScript } from 'next/document'
import SiteConfig from '../site.config'

// Runs before first paint so the page never flashes the wrong theme.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){}})()`

export default function Document() {
  return (
    <Html lang={SiteConfig.lang}>
      <Head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <meta name="description" content={SiteConfig.description} />
        <meta name="theme-color" content="#0c0d10" />

        <meta property="og:url" content={SiteConfig.siteUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={SiteConfig.title} />
        <meta property="og:description" content={SiteConfig.description} />

        <meta name="twitter:card" content="summary" />
        <meta name="twitter:url" content={SiteConfig.siteUrl} />
        <meta name="twitter:title" content={SiteConfig.title} />
        <meta name="twitter:description" content={SiteConfig.description} />

        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6334314630314298"
          crossOrigin="anonymous"
        />

        <link
          rel="icon"
          href={`${process.env.NEXT_PUBLIC_BASE_PATH}/images/logo.svg`}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
