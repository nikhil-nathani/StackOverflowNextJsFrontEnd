/** @type {import('next').NextConfig} */
module.exports = {
  env: {
    SITE_NAME: process.env.SITE_NAME ?? ''
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'secure.gravatar.com' }]
  }
}
