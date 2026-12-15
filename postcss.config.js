module.exports = {
  plugins: {
    // Makes the @custom-media breakpoints visible to every CSS module.
    '@csstools/postcss-global-data': {
      files: ['styles/custom-media.css']
    },
    'postcss-nested': {},
    'postcss-custom-media': {}
  }
}
