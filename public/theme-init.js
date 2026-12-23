;(function () {
  var saved = ''
  try {
    saved = localStorage.getItem('etyud:appearance') || ''
  } catch {
  }
  var device = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  var parts = saved.split(':')
  var mode = (parts[0] === 'light' || parts[0] === 'dark') && parts[1] === device ? parts[0] : device
  document.documentElement.dataset.theme = mode
  var meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', mode === 'light' ? '#ffffff' : '#222129')
})()
