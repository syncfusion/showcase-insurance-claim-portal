import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ButtonComponent } from '@syncfusion/ej2-react-buttons'
import { TextBoxComponent } from '@syncfusion/ej2-react-inputs'
import { ArrowLeft } from 'lucide-react'
import {
  getDraft,
  setDraft,
  updateDraft,
  type ClaimDraft,
} from '../state/claimDraft'
import './ContactInformation.css'

const DEFAULT_CONTACT_DRAFT: Omit<ClaimDraft, 'createdAt'> = {
  claimType: 'car',
  policyNumber: '4597631013',
  fullName: 'John Smith',
  dob: '2008-10-12',
  gender: 'male',
  details: 'Rear bumper dent from parking lot collision',
  permanentAddress: '910, Pinecrest Avenue, Austin, TX',
  zipCode: '78701',
  emailAddress: 'davidsmith@boldsign.dev',
  phoneNumber: '6465550147',
}

type FieldName = 'permanentAddress' | 'zipCode' | 'emailAddress' | 'phoneNumber'

export function ContactInformation() {
  const navigate = useNavigate()
  const draft = getDraft() ?? DEFAULT_CONTACT_DRAFT

  // Lazy initializer reads the module-scoped draft on the first render,
  // so we don't need an effect to re-sync React state with the store.
  const [formData, setFormData] = useState(() => {
    const initial = getDraft() ?? DEFAULT_CONTACT_DRAFT
    return {
      permanentAddress: initial.permanentAddress || DEFAULT_CONTACT_DRAFT.permanentAddress || '',
      zipCode: initial.zipCode || DEFAULT_CONTACT_DRAFT.zipCode || '',
      emailAddress: initial.emailAddress || DEFAULT_CONTACT_DRAFT.emailAddress || '',
      phoneNumber: initial.phoneNumber || DEFAULT_CONTACT_DRAFT.phoneNumber || '',
    }
  })

  // If no draft was found on first render, seed the store with the
  // default contact data so the rest of the flow has a draft to read.
  useEffect(() => {
    if (!getDraft()) {
      setDraft(DEFAULT_CONTACT_DRAFT)
    }
  }, [])

  const [errors, setErrors] = useState<Record<FieldName, string>>({
    permanentAddress: '',
    zipCode: '',
    emailAddress: '',
    phoneNumber: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const updateField = (name: FieldName, value: string) => {
    const nextFormData = { ...formData, [name]: value }
    setFormData(nextFormData)
    updateDraft(nextFormData)
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<FieldName, string> = {
      permanentAddress: '',
      zipCode: '',
      emailAddress: '',
      phoneNumber: '',
    }

    if (!formData.permanentAddress.trim()) {
      newErrors.permanentAddress = 'Permanent address is required'
    }
    if (!formData.zipCode.trim()) {
      newErrors.zipCode = 'Zip code is required'
    }
    if (!formData.emailAddress.trim()) {
      newErrors.emailAddress = 'Email address is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailAddress.trim())) {
      newErrors.emailAddress = 'Please enter a valid email address'
    }
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required'
    } else if (!/^\d{10}$|^\d{3}-\d{3}-\d{4}$|^\(\d{3}\) \d{3}-\d{4}$/.test(formData.phoneNumber.trim())) {
      newErrors.phoneNumber = 'Please enter a valid 10-digit phone number'
    }

    setErrors(newErrors)
    return Object.values(newErrors).every((m) => !m)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      if (draft) {
        setDraft({
          claimType: draft.claimType,
          policyNumber: draft.policyNumber,
          fullName: draft.fullName,
          dob: draft.dob,
          gender: draft.gender,
          details: draft.details,
          permanentAddress: formData.permanentAddress,
          zipCode: formData.zipCode,
          emailAddress: formData.emailAddress,
          phoneNumber: formData.phoneNumber,
        })
      }
      navigate('/sign')
    } catch (error) {
      console.error('Error submitting contact information:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!draft) return null

  return (
    <div className="contact">
      <main className="contact__body">
        <aside className="contact__aside">
          <div className="contact__progress" aria-label="Step 2 of 2">
            <span className="contact__progress-step contact__progress-step--active" />
            <span className="contact__progress-step contact__progress-step--active" />
          </div>
          <div className="contact__progress-label">2 of 2</div>
          <img
            className="contact__illustration"
            src="address-banner.png"
            alt="Address location illustration"
          />
        </aside>

        <section className="contact__panel" aria-labelledby="contact-heading">
          <h1 className="contact__heading" id="contact-heading">Contact Information</h1>

          <form onSubmit={handleSubmit} className="contact__form">
            <div className="contact__field contact__field--full">
              <label htmlFor="permanentAddress" className="contact__field-label">
                Permanent address <span className="contact__required">*</span>
              </label>
              <TextBoxComponent
                id="permanentAddress"
                multiline
                value={formData.permanentAddress}
                change={(e: { value?: string | number }) =>
                  updateField('permanentAddress', e.value == null ? '' : String(e.value))
                }
                placeholder="Street, city, state"
                floatLabelType="Never"
                cssClass={errors.permanentAddress ? 'e-error' : ''}
                htmlAttributes={{ rows: '3' }}
              />
              {errors.permanentAddress && (
                <span className="contact__error">{errors.permanentAddress}</span>
              )}
            </div>

            <div className="contact__grid">
              <div className="contact__field">
                <label htmlFor="zipCode" className="contact__field-label">
                  Zip code <span className="contact__required">*</span>
                </label>
                <TextBoxComponent
                  id="zipCode"
                  value={formData.zipCode}
                  change={(e: { value?: string | number }) =>
                    updateField('zipCode', e.value == null ? '' : String(e.value))
                  }
                  placeholder="e.g. 78701"
                  floatLabelType="Never"
                  cssClass={errors.zipCode ? 'e-error' : ''}
                />
                {errors.zipCode && (
                  <span className="contact__error">{errors.zipCode}</span>
                )}
              </div>
              <div className="contact__field">
                <label htmlFor="emailAddress" className="contact__field-label">
                  Email address <span className="contact__required">*</span>
                </label>
                <TextBoxComponent
                  id="emailAddress"
                  type="email"
                  value={formData.emailAddress}
                  change={(e: { value?: string | number }) =>
                    updateField('emailAddress', e.value == null ? '' : String(e.value))
                  }
                  placeholder="name@example.com"
                  floatLabelType="Never"
                  cssClass={errors.emailAddress ? 'e-error' : ''}
                />
                {errors.emailAddress && (
                  <span className="contact__error">{errors.emailAddress}</span>
                )}
              </div>
              <div className="contact__field">
                <label htmlFor="phoneNumber" className="contact__field-label">
                  Phone number <span className="contact__required">*</span>
                </label>
                <TextBoxComponent
                  id="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  change={(e: { value?: string | number }) =>
                    updateField('phoneNumber', e.value == null ? '' : String(e.value))
                  }
                  placeholder="e.g. 6465550147"
                  floatLabelType="Never"
                  cssClass={errors.phoneNumber ? 'e-error' : ''}
                />
                {errors.phoneNumber && (
                  <span className="contact__error">{errors.phoneNumber}</span>
                )}
              </div>
            </div>

            <div className="contact__actions">
              <ButtonComponent
                cssClass="e-outline"
                onClick={(e: any) => {
                  e.preventDefault();
                  navigate(draft?.claimType ? `/${draft.claimType}` : '/');
                }}
                aria-label="Back to claim details"
              >
                <span className="e-btn-icon" aria-hidden="true">
                  <ArrowLeft size={16} />
                </span>
                <span>Back</span>
              </ButtonComponent>
              <ButtonComponent
                isPrimary
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? 'Submitting…' : 'Submit'}
              </ButtonComponent>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}
