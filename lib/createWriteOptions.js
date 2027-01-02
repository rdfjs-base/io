import mediaTypes from '../mediaTypes.js'

function createWriteOptions (url, body) {
  const headers = new Headers()

  const ext = url.toString().match(/\.([a-z0-9]+)$/i)
  const contentType = mediaTypes.get(ext && ext[1].toLowerCase())

  if (contentType) {
    headers.set('content-type', contentType)
  }

  return {
    method: 'PUT',
    headers,
    body
  }
}

export default createWriteOptions
