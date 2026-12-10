import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Camera, Check, Download, ImagePlus, LoaderCircle, ShieldCheck, Sparkles, X } from 'lucide-react'

export default function VirtualTryOnModal({ product, onClose }) {
  const [stage, setStage] = useState('upload')
  const [personFile, setPersonFile] = useState(null)
  const [photoUrl, setPhotoUrl] = useState('')
  const [resultUrl, setResultUrl] = useState('')
  const [cameraOpen, setCameraOpen] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)
  const videoRef = useRef(null)
  const closeButtonRef = useRef(null)
  const requestControllerRef = useRef(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  useEffect(() => {
    if (!photoUrl) return undefined
    return () => URL.revokeObjectURL(photoUrl)
  }, [photoUrl])

  useEffect(() => {
    if (!resultUrl) return undefined
    return () => URL.revokeObjectURL(resultUrl)
  }, [resultUrl])

  useEffect(() => () => {
    requestControllerRef.current?.abort()
    requestControllerRef.current = null
  }, [])

  useEffect(() => {
    if (!cameraOpen) return undefined

    let active = true
    let stream
    const video = videoRef.current
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Camera access is not available in this browser. Please choose a photo instead.')
        setCameraOpen(false)
        return
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        if (!active) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        video.srcObject = stream
        await video.play()
      } catch {
        setError('We could not access your camera. Check your browser permission or choose a photo instead.')
        setCameraOpen(false)
      }
    }

    startCamera()
    return () => {
      active = false
      stream?.getTracks().forEach((track) => track.stop())
      if (video) video.srcObject = null
    }
  }, [cameraOpen])

  const setPhoto = (file) => {
    setError('')
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Please choose an image smaller than 10 MB.')
      return
    }

    setPersonFile(file)
    setPhotoUrl(URL.createObjectURL(file))
    setResultUrl('')
    setCameraOpen(false)
    setStage('consent')
  }

  const capturePhoto = () => {
    const video = videoRef.current
    if (!video?.videoWidth || !video.videoHeight) {
      setError('The camera is still starting. Please try again in a moment.')
      return
    }

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const context = canvas.getContext('2d')
    if (!context) {
      setError('Photo capture is not available in this browser. Please choose a photo instead.')
      return
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob((blob) => {
      if (!blob) {
        setError('We could not capture that photo. Please try again.')
        return
      }
      setPhoto(blob)
    }, 'image/jpeg', 0.9)
  }

  const generateTryOn = async () => {
    if (!personFile) {
      setError('Choose a photo before generating a try-on.')
      return
    }

    setError('')
    setIsGenerating(true)
    setStage('generating')
    setResultUrl('')
    const controller = new AbortController()
    requestControllerRef.current = controller
    const formData = new FormData()
    formData.append('person_image', personFile, 'person-photo.jpg')
    formData.append('garment_url', product.image)

    try {
      const response = await fetch('/api/try-on', { method: 'POST', body: formData, signal: controller.signal })
      if (!response.ok) {
        const isJson = response.headers.get('content-type')?.includes('application/json')
        const errorBody = isJson ? await response.json() : null
        const message = errorBody?.detail || (
          response.status === 502
            ? 'The self-hosted AI server is not reachable. Start it using the command in README.md.'
            : `Try-on generation failed (${response.status}).`
        )
        throw new Error(message)
      }

      const image = await response.blob()
      if (!image.type.startsWith('image/')) throw new Error('The try-on server returned an invalid image.')
      setResultUrl(URL.createObjectURL(image))
      setStage('result')
    } catch (requestError) {
      if (requestError.name === 'AbortError') return
      setError(
        requestError instanceof TypeError
          ? 'Could not reach the self-hosted try-on server. Start the backend and try again.'
          : requestError instanceof Error ? requestError.message : 'Try-on generation failed.',
      )
      setStage('confirm')
    } finally {
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null
        setIsGenerating(false)
      }
    }
  }

  const stageNumber = stage === 'upload' || stage === 'consent' ? 1 : stage === 'confirm' ? 2 : 3

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-ink/60 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="try-on-title" aria-describedby="try-on-description" className="relative my-auto flex max-h-[min(900px,95dvh)] w-full max-w-[760px] flex-col overflow-hidden border border-white/65 bg-off-white shadow-2xl">
        <header className="flex shrink-0 items-start justify-between border-b border-ink/10 px-5 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-wine">Nathara · personal preview</p>
            <h2 id="try-on-title" className="editorial-heading mt-1 text-3xl leading-none text-ink">
              {stage === 'consent' ? 'Before your first try-on' : stage === 'confirm' ? 'Review your photo' : stage === 'generating' ? 'Creating your look' : stage === 'result' ? 'Your try-on result' : 'Virtual try-on'}
            </h2>
            <p id="try-on-description" className="mt-1 text-[11px] text-ink/55">Generated by your self-hosted Nathara AI server</p>
          </div>
          <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="Close virtual try-on" className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 text-ink/65 transition hover:border-wine hover:text-wine">
            <X size={18} />
          </button>
        </header>

        <div data-lenis-prevent tabIndex={0} aria-label="Virtual try-on steps" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 focus:outline-none sm:px-10 sm:py-8">
          <div className="mx-auto flex max-w-[480px] items-center justify-center gap-3" aria-label={`Step ${stageNumber} of 3`}>
            {[1, 2, 3].map((number) => (
              <div key={number} className="flex items-center gap-3">
                <span className={`grid h-8 w-8 place-items-center rounded-full text-xs ${stageNumber >= number ? 'bg-wine text-white' : 'bg-cream-warm text-ink/55'}`}>
                  {stageNumber > number ? <Check size={14} /> : number}
                </span>
                {number < 3 && <span className={`h-px w-12 sm:w-20 ${stageNumber > number ? 'bg-wine' : 'bg-ink/15'}`} />}
              </div>
            ))}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              setPhoto(event.target.files?.[0])
              event.target.value = ''
            }}
          />

          {!cameraOpen && stage === 'upload' && (
            <div className="mx-auto mt-7 max-w-[500px] text-center">
              <h3 className="editorial-heading text-4xl text-ink">Ready to try it on?</h3>
              <p className="mx-auto mt-2 max-w-[390px] text-sm font-light leading-6 text-ink/60">
                Choose a full-length photo or take one now to preview it with {product.name}.
              </p>
              <div className="mx-auto mt-6 flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border border-peach bg-cream">
                <img src={product.image} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => fileInputRef.current?.click()} className="flex min-h-12 items-center justify-center gap-2 bg-wine px-5 text-[10px] uppercase tracking-[0.12em] text-white transition hover:bg-wine-dark">
                  <ImagePlus size={16} /> Choose your photo
                </button>
                <button type="button" onClick={() => { setError(''); setCameraOpen(true) }} className="flex min-h-12 items-center justify-center gap-2 border border-ink/20 px-5 text-[10px] uppercase tracking-[0.12em] text-ink transition hover:border-wine hover:text-wine">
                  <Camera size={16} /> Take a photo
                </button>
              </div>
            </div>
          )}

          {cameraOpen && (
            <div className="mx-auto mt-6 max-w-[500px]">
              <video ref={videoRef} autoPlay playsInline muted aria-label="Camera preview" className="aspect-[3/4] max-h-[48vh] w-full bg-ink object-cover" />
              <div className="mt-4 flex justify-center gap-3">
                <button type="button" onClick={() => { setCameraOpen(false); setError('') }} className="min-h-11 border border-ink/20 px-5 text-[10px] uppercase tracking-[0.12em]">Cancel</button>
                <button type="button" onClick={capturePhoto} className="min-h-11 bg-wine px-6 text-[10px] uppercase tracking-[0.12em] text-white hover:bg-wine-dark">Capture photo</button>
              </div>
            </div>
          )}

          {!cameraOpen && stage === 'consent' && photoUrl && (
            <div className="mx-auto mt-6 max-w-[500px] text-center">
              <div className="mx-auto h-28 w-28 overflow-hidden rounded-full border border-peach bg-cream">
                <img src={photoUrl} alt="Your selected photo" className="h-full w-full object-cover" />
              </div>
              <h3 className="editorial-heading mt-5 text-4xl text-ink">Before your first try-on</h3>
              <p className="mx-auto mt-2 max-w-[410px] text-sm font-light leading-6 text-ink/60">Here&apos;s how this preview uses your photo. You choose whether to continue.</p>
              <div className="mt-5 space-y-3 text-left">
                <div className="flex items-start gap-3 rounded-sm bg-cream px-4 py-3 text-[12px] leading-5 text-ink/75">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-off-white text-wine"><Sparkles size={16} /></span>
                  <span>Your photo and the selected dress image will be sent to your configured Nathara AI server to generate the try-on. No third-party try-on service is used.</span>
                </div>
                <div className="flex items-start gap-3 rounded-sm bg-cream px-4 py-3 text-[12px] leading-5 text-ink/75">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-off-white text-wine"><ShieldCheck size={16} /></span>
                  <span>The backend processes images for this request and does not save them. Model weights may be downloaded during setup or first use, but your photo is not sent to the model publisher.</span>
                </div>
              </div>
                <p className="mt-5 text-[10px] leading-5 text-ink/55">Continue only if you agree to send this photo to the server configured for Nathara.</p>
                <button type="button" onClick={() => setStage('confirm')} className="mt-4 min-h-12 w-full bg-wine px-5 text-[10px] uppercase tracking-[0.12em] text-white transition hover:bg-wine-dark">
                  Agree and continue
              </button>
                <button type="button" onClick={() => { setPhotoUrl(''); setPersonFile(null); setStage('upload') }} className="mt-2 min-h-10 px-5 text-[10px] uppercase tracking-[0.12em] text-ink/55 hover:text-wine">
                Not now
              </button>
            </div>
          )}

          {!cameraOpen && stage === 'confirm' && photoUrl && (
            <div className="mx-auto mt-7 max-w-[570px]">
              <div className="text-center">
                <h3 className="editorial-heading text-4xl text-ink">Your photo is ready</h3>
                <p className="mt-2 text-sm font-light text-ink/60">Your photo will be used with {product.name} to create a try-on image.</p>
              </div>
              <div className="relative mt-6 overflow-hidden rounded-2xl bg-cream">
                <img src={photoUrl} alt="Your selected photo" className="mx-auto aspect-[0.82] max-h-[50vh] w-full object-contain" />
                <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-off-white px-5 py-3 text-[10px] uppercase tracking-[0.12em] text-ink shadow-lg transition hover:text-wine">
                  Change photo
                </button>
              </div>
              <p className="mt-4 text-center text-[11px] text-ink/55">{product.name} · {product.type}</p>
              <button type="button" onClick={generateTryOn} disabled={isGenerating} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 bg-wine px-5 text-[10px] uppercase tracking-[0.12em] text-white transition hover:bg-wine-dark disabled:cursor-wait disabled:opacity-70">
                {isGenerating ? <><LoaderCircle size={16} className="animate-spin" /> Creating your try-on</> : 'Try it on now'}
              </button>
              <p className="mt-3 text-center text-[10px] leading-5 text-ink/50">Your photo is sent only to the configured self-hosted inference server.</p>
            </div>
          )}

          {!cameraOpen && stage === 'generating' && (
            <div className="mx-auto mt-16 max-w-[420px] text-center" aria-live="polite">
              <LoaderCircle size={32} className="mx-auto animate-spin text-wine" />
              <h3 className="editorial-heading mt-5 text-4xl text-ink">Creating your look</h3>
              <p className="mt-2 text-sm font-light leading-6 text-ink/60">The first try-on loads the AI model, and image generation can take several minutes, especially on CPU. Please keep this window open.</p>
            </div>
          )}

          {!cameraOpen && stage === 'result' && resultUrl && (
            <div className="mx-auto mt-7 max-w-[570px]">
              <div className="text-center">
                <h3 className="editorial-heading text-4xl text-ink">Your try-on result</h3>
                <p className="mt-2 text-sm font-light text-ink/60">{product.name} · AI-generated preview</p>
              </div>
              <div className="relative mt-6 overflow-hidden rounded-2xl bg-cream">
                <img src={resultUrl} alt={`${product.name} virtually tried on`} className="mx-auto max-h-[58vh] w-full object-contain" />
                <span className="absolute bottom-4 right-4 rounded-full bg-ink/75 px-3 py-2 text-[9px] uppercase tracking-[0.14em] text-white">AI modified</span>
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <a href={resultUrl} download="nathara-try-on.jpg" className="flex min-h-10 items-center gap-2 bg-wine px-5 text-[10px] uppercase tracking-[0.12em] text-white hover:bg-wine-dark">
                  <Download size={14} /> Download result
                </a>
                <button type="button" onClick={() => setStage('confirm')} className="flex min-h-10 items-center gap-2 border border-ink/20 px-5 text-[10px] uppercase tracking-[0.12em] text-ink hover:border-wine hover:text-wine">
                  <ArrowLeft size={14} /> Try again
                </button>
              </div>
            </div>
          )}

          {error && <p role="alert" className="mx-auto mt-4 max-w-[500px] text-center text-xs text-red-700">{error}</p>}

          {stage === 'upload' && <p className="mx-auto mt-7 flex max-w-[500px] items-start justify-center gap-2 text-center text-[10px] leading-5 text-ink/50">
            <ShieldCheck size={14} className="mt-0.5 shrink-0" />
            Your photo is not sent anywhere until you review and agree on the next step.
          </p>}
        </div>
      </section>
    </div>,
    document.body,
  )
}
