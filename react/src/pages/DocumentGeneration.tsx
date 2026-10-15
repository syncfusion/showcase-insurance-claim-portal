import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ButtonComponent } from '@syncfusion/ej2-react-buttons'
import { PdfDocument } from '@syncfusion/ej2-pdf'
import {
  Annotation,
  FormDesigner,
  FormFields,
  Inject,
  LinkAnnotation,
  Magnification,
  Navigation,
  PdfViewerComponent,
  Print,
  TextSearch,
  TextSelection,
  ThumbnailView,
  Toolbar,
} from '@syncfusion/ej2-react-pdfviewer'
import { ArrowLeft, Download, Home } from 'lucide-react'
import './DocumentGeneration.css'
import { clearDraft, getDraft, type ClaimDraft } from '../state/claimDraft'
import { generateClaimPdf } from '../utils/generateClaimPdf'
import {
  readSignatureWithSyncfusion,
  sealPdf,
  toArrayBuffer,
  validateSignedPdf,
} from '../utils/secureSign'

type Status = 'idle' | 'loading' | 'ready' | 'error'
const REQUIRED_SIGNATURE_FIELD_NAMES = ['policyholderSignature']
const ACKNOWLEDGEMENT_FIELD_NAME = 'acknowledgement'

export function DocumentGeneration() {
  const navigate = useNavigate()
  const [draft] = useState<ClaimDraft | null>(() => getDraft())
  const [status, setStatus] = useState<Status>('loading')
  const [viewerReady, setViewerReady] = useState(false)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [documentId, setDocumentId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [downloadError, setDownloadError] = useState<string | null>(null)
  const [isDownloading, setIsDownloading] = useState(false)
  const [showSignatureToast, setShowSignatureToast] = useState(false)
  const [submittedPdf, setSubmittedPdf] = useState<Blob | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Generation key bumps every time the user hits "Regenerate" so the
  // effect re-runs even when the draft is unchanged.
  const [regenKey, setRegenKey] = useState(0)
  const [showTermsToast, setShowTermsToast] = useState(false);
  // Track the active object URL so we can revoke it on unmount or rebuild.
  const urlRef = useRef<string | null>(null)
  const viewerRef = useRef<PdfViewerComponent | null>(null)

  // If the user lands here with no draft, send them back to the landing page.
  useEffect(() => {
    if (draft === null) {
      navigate('/', { replace: true })
    }
  }, [draft, navigate])

  // Generate (or regenerate) the PDF whenever the draft or regen key changes.
  useEffect(() => {
    if (!draft) return
    let cancelled = false
    const nextDocumentId = crypto.randomUUID()

    generateClaimPdf(draft)
      .then((blob) => {
        if (cancelled) return
        if (urlRef.current) {
          URL.revokeObjectURL(urlRef.current)
        }
        const url = URL.createObjectURL(blob)
        urlRef.current = url
        setPdfUrl(url)
        setDocumentId(nextDocumentId)
        setStatus('ready')
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to generate the claim document.'
        setError(message)
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [draft, regenKey])

  // Clean up the object URL on unmount.
  useEffect(() => {
    return () => {
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current)
        urlRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!showSignatureToast) return
    const timeoutId = window.setTimeout(() => setShowSignatureToast(false), 4000)
    return () => window.clearTimeout(timeoutId)
  }, [showSignatureToast])

  useEffect(() => {
    if (!showTermsToast) return
    const timeoutId = window.setTimeout(() => setShowTermsToast(false), 4000)
    return () => window.clearTimeout(timeoutId)
  }, [showTermsToast])

  const onRegenerate = useCallback(() => {
    setStatus('loading')
    setViewerReady(false)
    setError(null)
    setRegenKey((k) => k + 1)
  }, [])

  // Resolve which field (signature or acknowledgement) still needs user
  // attention, or `null` when both are complete. Signature is reported first
  // because it is the harder gate to recover from in the existing submission
  // flow.
  const getMissingFieldName = useCallback((): string | null => {
    const viewer = viewerRef.current
    if (!viewer || !viewerReady) return null
    
    const fields = viewer.retrieveFormFields() ?? []

    const acknowledgementField = fields.find(
      (field) => field.name === ACKNOWLEDGEMENT_FIELD_NAME,
    )
    // Checkbox fields expose isChecked (boolean); some viewer builds surface only
    // the string `value` (e.g. 'true'/'false'). Accept either so the gate works
    // across the version of @syncfusion/ej2-react-pdfviewer installed.
    const acknowledgementChecked =
      acknowledgementField != null &&
      (typeof acknowledgementField.isChecked === 'boolean'
        ? acknowledgementField.isChecked
        : String(acknowledgementField.value).toLowerCase() === 'true')
    if (!acknowledgementChecked) return ACKNOWLEDGEMENT_FIELD_NAME
    
    const missingSignatureName = REQUIRED_SIGNATURE_FIELD_NAMES.find((name) => {
      const field = fields.find((f) => f.name === name)
      return !field?.value?.trim()
    })
    if (missingSignatureName) return missingSignatureName

    return null
  }, [viewerReady])

  const onNextField = useCallback(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    const fieldName = getMissingFieldName()
    if (!fieldName) return
    viewer.focusFormField(fieldName)
  }, [getMissingFieldName])

  const onDocumentLoad = useCallback(() => {
    window.requestAnimationFrame(() => {
      const viewer = viewerRef.current
      viewer?.updateViewerContainer()
      viewer?.magnification.fitToAuto()
      setViewerReady(true)
    })
  }, [])

  const onSubmit = useCallback(async () => {
    const viewer = viewerRef.current
    if (!viewer || !viewerReady) return

    const fields = viewer.retrieveFormFields()
    const missingSignatureName = REQUIRED_SIGNATURE_FIELD_NAMES.find((name) =>
      !fields.find((field) => field.name === name)?.value?.trim(),
    )
    if (missingSignatureName) {
      setShowSignatureToast(true)
      setShowTermsToast(false)
      viewer.focusFormField(missingSignatureName)
      return
    }

    const acknowledgementField = fields.find(
      (field) => field.name === ACKNOWLEDGEMENT_FIELD_NAME,
    )
    // Checkbox fields expose isChecked (boolean); some viewer builds surface only
    // the string `value` (e.g. 'true'/'false'). Accept either so the gate works
    // across the version of @syncfusion/ej2-react-pdfviewer installed.
    const acknowledgementChecked =
      acknowledgementField != null &&
      (typeof acknowledgementField.isChecked === 'boolean'
        ? acknowledgementField.isChecked
        : String(acknowledgementField.value).toLowerCase() === 'true')
    if (!acknowledgementChecked) {
      setShowTermsToast(true)
      setShowSignatureToast(false)
      viewer.focusFormField(ACKNOWLEDGEMENT_FIELD_NAME)
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const blob = await viewer.saveAsBlob()
      setSubmittedPdf(blob)
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save your submitted claim.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }, [viewerReady])

  const onDownloadSubmittedPdf = useCallback(async () => {
    if (!submittedPdf || !draft) return
    setDownloadError(null)
    setIsDownloading(true)

    try {
      const bytes = new Uint8Array(await submittedPdf.arrayBuffer())
      const pdfDocument = new PdfDocument(bytes)
      let flattenedBytes: Uint8Array
      try {
        for (let index = 0; index < pdfDocument.form.count; index += 1) {
          pdfDocument.form.fieldAt(index).flatten = true
        }
        flattenedBytes = pdfDocument.save()
      } finally {
        pdfDocument.destroy()
      }

      const fileName = `claim-${draft.claimType}-${draft.policyNumber}-signed.pdf`
      const signedBytes = await sealPdf(flattenedBytes, {
        documentName: fileName,
        signerName: draft.fullName,
        reason: 'Insurance claim submission',
        events: [{
          action: 'Claim submitted and digitally sealed',
          actor: draft.fullName,
          at: new Date().toISOString(),
        }],
      })
      const validation = await validateSignedPdf(signedBytes)
      if (validation.status !== 'valid') {
        throw new Error(`Digital signature validation failed: ${validation.statusLabel}. ${validation.integrity.detail}; ${validation.signature.detail}; ${validation.identity.detail}`)
      }
      const signatureInfo = readSignatureWithSyncfusion(signedBytes)
      if (!signatureInfo.signedDate || !signatureInfo.subjectName || !signatureInfo.issuerName) {
        throw new Error('Syncfusion could not read back the digital signature certificate.')
      }

      const signedPdf = new Blob([toArrayBuffer(signedBytes)], {
        type: 'application/pdf',
      })
      const url = URL.createObjectURL(signedPdf)
      const link = document.createElement('a')
      link.href = url
      link.download = `claim-${draft.claimType}-${draft.policyNumber}-signed.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err: unknown) {
      setDownloadError(
        err instanceof Error ? err.message : 'Unable to digitally sign and validate the submitted claim.',
      )
    } finally {
      setIsDownloading(false)
    }
  }, [draft, submittedPdf])
  let checkFlag = false;

  // The signature dialog belongs to the viewer and is rebuilt on every open; it has no property for a default
  // typed name. While the Type tab's name box is shown and empty, fill in the person's name once per opening
  // and fire the input events the dialog draws its four font previews from. The person can still change it.
  useEffect(() => {
    if (!draft?.fullName) return;
    let filledFor: Element | null = null;
    const timer = window.setInterval(() => {
      const dialog = document.getElementById(`claim-document-viewer_signature_window`);
      if (!dialog || !dialog.classList.contains('e-popup-open')) { filledFor = null; return; };
      if (!checkFlag) {
        const checkbox = dialog.querySelector('.e-checkbox') as HTMLInputElement;
        checkbox.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        checkFlag = true;
      }
      // const checkboxes = dialog.querySelectorAll('.e-checkbox') as NodeListOf<HTMLInputElement>;
      // for (const checkbox of checkboxes) {
      //   if (checkbox.checked === false) {
      //     checkbox.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      //   }
      // }
      const box = dialog.querySelector<HTMLInputElement>('input[id$="_e-pv-Signtext-box"]');
      console.log(box, box?.value, filledFor);
      if (!box || box.offsetParent === null || filledFor === box) return;
      filledFor = box;
      if (box.value) return;
      box.value = draft.fullName;
      box.dispatchEvent(new Event('input', { bubbles: true }));
      box.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'End' }));
    }, 200);
    return () => window.clearInterval(timer);
  }, [draft?.fullName]);

  if (!draft) {
    // The effect above redirects; render a minimal placeholder in the meantime.
    return (
      <div className="gen">
        <p className="gen__empty">Returning to the start…</p>
      </div>
    )
  }

  if (submittedPdf) {
    return (
      <main className="gen__success" aria-labelledby="submission-heading">
        <section className="gen__success-copy">
          <h1 id="submission-heading">Claim submitted successfully!</h1>
          <p>
            Thank you for submitting your claim with the Cubeflakes Insurance Claim Portal.
            We appreciate your trust in our company to handle your insurance needs. Our team
            will carefully review your claim and process it as quickly as possible. You can
            expect to hear from us soon regarding the status of your claim.
          </p>
          <p>You can download the signed document for your records in the meantime.</p>
          {downloadError && <p role="alert">{downloadError}</p>}
          <div className="gen__success-actions">
            <ButtonComponent
              isPrimary
              onClick={() => void onDownloadSubmittedPdf()}
              disabled={isDownloading}
              aria-label="Download the signed claim document"
            >
              <span className="e-btn-icon" aria-hidden="true">
                <Download size={16} />
              </span>
              <span>{isDownloading ? 'Signing…' : 'Download signed PDF'}</span>
            </ButtonComponent>
            <ButtonComponent
              cssClass="e-outline"
              onClick={() => {
                clearDraft()
                navigate('/')
              }}
              aria-label="Return to home"
            >
              <span className="e-btn-icon" aria-hidden="true">
                <Home size={16} />
              </span>
              <span>Home</span>
            </ButtonComponent>
          </div>
        </section>
        <img
          className="gen__success-illustration"
          src="success-final-banner.png"
          alt="Claim submitted successfully"
        />
      </main>
    )
  }

  return (
    <div className="gen">
      <div className="gen__topbar">
        <ButtonComponent
          cssClass="e-flat e-round gen__back"
          onClick={() => navigate('/contact')}
          aria-label="Back to contact information"
        >
          <span className="e-btn-icon" aria-hidden="true">
            <ArrowLeft size={18} />
          </span>
        </ButtonComponent>
        <div className="gen__document-title">
          <strong>Insurance Claim Document</strong>
          <span>{documentId ? `Reference ${documentId}` : 'Preparing document'}</span>
        </div>
        <div className="gen__status" role="status">
          <span className={`gen__status-dot gen__status-dot--${status}`} />
          {status === 'ready' ? 'Ready to review' : status === 'error' ? 'Generation failed' : 'Preparing'}
        </div>
        <div className="gen__toolbar-actions">
          <ButtonComponent
            cssClass="e-outline"
            onClick={onNextField}
            disabled={!viewerReady || getMissingFieldName() === null}
            aria-label="Next field"
            title="Next field"
          >
            Next Field
          </ButtonComponent>
          <ButtonComponent
            isPrimary
            onClick={() => void onSubmit()}
            disabled={status !== 'ready' || !viewerReady || isSubmitting}
            aria-label="Submit claim"
          >
            {isSubmitting ? 'Submitting…' : 'Submit'}
          </ButtonComponent>
        </div>
      </div>

      {showSignatureToast && (
        <div className="gen__toast" role="alert">
          Signature is required. Please sign the highlighted field to continue.
        </div>
      )}

      {showTermsToast && (
        <div className="gen__toast" role="alert">
          Please accept the terms and conditions to continue.
        </div>
      )}

      {submitError && <p className="gen__submit-error" role="alert">{submitError}</p>}

      <main className="gen__body" aria-label="Claim document viewer">
        {status === 'loading' && (
          <div className="gen__overlay" role="status">
            <span className="gen__spinner" aria-hidden="true" />
            <span>Preparing your claim document…</span>
          </div>
        )}

        {status === 'error' && (
          <div className="gen__error" role="alert">
            <strong>We couldn't build the PDF.</strong>
            <p>{error}</p>
            <ButtonComponent isPrimary onClick={onRegenerate}>
              Try again
            </ButtonComponent>
          </div>
        )}

        {status === 'ready' && pdfUrl && (
          <>
                <PdfViewerComponent
                  key={pdfUrl}
                  ref={viewerRef}
                  id="claim-document-viewer"
                  documentPath={pdfUrl}
                  resourceUrl={`${window.location.origin}/insurance-claim-portal/react/ej2-pdfviewer-lib`}
                  width="100%"
                  height="100%"
                  enableToolbar={false}
                  // toolbarSettings={{ toolbarItems: ['PageNavigationTool', 'MagnificationTool'] }}
                  enableNavigation={true}
                  enableMagnification={true}
                  enableTextSearch={true}
                  enableTextSelection={true}
                  enableThumbnail={true}
                  isThumbnailViewOpen={true}
                  enableAnnotation={true}
                  enableFormFields={true}
                  documentLoad={onDocumentLoad}
                >
                  <Inject services={[
                    Toolbar,
                    Magnification,
                    Navigation,
                    LinkAnnotation,
                    ThumbnailView,
                    Print,
                    TextSelection,
                    TextSearch,
                    Annotation,
                    FormFields,
                    FormDesigner
                  ]} />
                </PdfViewerComponent>
          </>
        )}
      </main>
    </div>
  )
}
