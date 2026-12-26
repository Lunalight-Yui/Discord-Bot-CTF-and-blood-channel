// image to text

const Tesseract = require('tesseract.js')

let _workerPromise = null
let _lang = null
let _queue = Promise.resolve()

async function getWorker(lang) {
  if (_workerPromise && _lang === lang) return _workerPromise
  const prev = _workerPromise
  _lang = lang
  _workerPromise = (async () => {
    if (prev) {
      const oldWorker = await prev.catch(() => null)
      if (oldWorker) await oldWorker.terminate().catch(() => {})
    }
    return Tesseract.createWorker(lang)
  })()
  try {
    return await _workerPromise
  } catch (err) {
    _workerPromise = null
    _lang = null
    throw err
  }
}

/**
 * @param {Buffer} buf For image
 * @returns {Promise<string>} OCR result
 */
function ocrImage(buf) {
  const run = async () => {
    const lang = process.env.OCR_LANG || 'eng'
    try {
      const worker = await getWorker(lang)
      const { data } = await worker.recognize(buf)
      return (data.text ?? '').trim()
    } catch (err) {
      console.error('[ocr] failed:', err.message)
      return ''
    }
  }

  const next = _queue.then(run, run)
  _queue = next.catch(() => {})
  return next
}

module.exports = { ocrImage }
