// `npm run build:pages` (or GITHUB_PAGES=true) produces a static export for
// GitHub Pages: demo data only, served from the repository's sub-path.
const isPages =
  process.env.GITHUB_PAGES === 'true' ||
  process.env.npm_lifecycle_event === 'build:pages'

const basePath = isPages ? '/StackOverflowNextJsFrontEnd' : ''

/** @type {import('next').NextConfig} */
module.exports = {
  ...(isPages && {
    output: 'export',
    trailingSlash: true,
    basePath,
    images: { unoptimized: true }
  }),
  env: {
    SITE_NAME: process.env.SITE_NAME ?? '',
    STATIC_EXPORT: isPages ? '1' : '',
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_DEMO: isPages ? '1' : (process.env.NEXT_PUBLIC_DEMO ?? '')
  }
}
