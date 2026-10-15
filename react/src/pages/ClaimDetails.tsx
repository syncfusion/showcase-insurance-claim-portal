import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ButtonComponent } from '@syncfusion/ej2-react-buttons'
import { TextBoxComponent } from '@syncfusion/ej2-react-inputs'
import { DatePickerComponent } from '@syncfusion/ej2-react-calendars'
import { DropDownListComponent } from '@syncfusion/ej2-react-dropdowns'
import './ClaimDetails.css'
import {
  getDraft,
  getClaimFormValues,
  setClaimFormValues,
  setDraft,
  type ClaimFormValues,
  type ClaimTypeId,
} from '../state/claimDraft'
import { ArrowLeft } from 'lucide-react'

const CLAIM_META: Record<
  ClaimTypeId,
  { label: string; incident: string; illustration: string }
> = {
  car: {
    label: 'Car Insurance Claim Form',
    incident: 'Vehicle incident details',
    illustration: 'claim-illustration.png',
  },
  home: {
    label: 'Home Insurance Claim Form',
    incident: 'Property damage details',
    illustration: 'claim-illustration.png',
  },
  life: {
    label: 'Life Insurance Claim Form',
    incident: 'Claim circumstances',
    illustration: 'claim-illustration.png',
  },
}

const DEFAULT_CLAIM_VALUES: Record<ClaimTypeId, ClaimFormValues> = {
  car: {
    policyNumber: '4597631013',
    fullName: 'John Smith',
    dob: '2006-10-12',
    gender: 'male',
    details: 'Rear bumper dent from parking lot collision',
  },
  home: {
    policyNumber: 'HOM-2026-445001',
    fullName: 'John Smith',
    dob: '2006-10-12',
    gender: 'male',
    details: 'Water damage to the kitchen ceiling after a burst pipe',
  },
  life: {
    policyNumber: 'LIF-2026-121045',
    fullName: 'John Smith',
    dob: '2006-10-12',
    gender: 'male',
    details: 'Requesting claim information for a recent policyholder update',
  },
}

const GENDER_OPTIONS: { id: string; text: string }[] = [
  { id: 'female', text: 'Female' },
  { id: 'male', text: 'Male' },
  { id: 'non-binary', text: 'Non-binary' },
  { id: 'prefer-not-to-say', text: 'Prefer not to say' },
]

const isClaimType = (value: string): value is ClaimTypeId =>
  value === 'car' || value === 'home' || value === 'life'

type FieldName = keyof ClaimFormValues

export function ClaimDetails() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const segment = pathname.split('/').filter(Boolean)[0] ?? 'car'
  const claimType: ClaimTypeId = isClaimType(segment) ? segment : 'car'
  const meta = CLAIM_META[claimType]
  const savedValues = getClaimFormValues(claimType) ?? DEFAULT_CLAIM_VALUES[claimType]

  const [policyNumber, setPolicyNumber] = useState(savedValues.policyNumber)
  const [fullName, setFullName] = useState(savedValues.fullName)
  const [dob, setDob] = useState(savedValues.dob)
  const [gender, setGender] = useState(savedValues.gender)
  const [details, setDetails] = useState(savedValues.details)

  const updateClaimForm = (values: Partial<ClaimFormValues>) => {
    setClaimFormValues(claimType, {
      policyNumber,
      fullName,
      dob,
      gender,
      details,
      ...values,
    })
  }

  const [errors, setErrors] = useState<Record<FieldName, string>>({
    policyNumber: '',
    fullName: '',
    dob: '',
    gender: '',
    details: '',
  })

  const clearFieldError = (field: FieldName) => {
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: '' }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<FieldName, string> = {
      policyNumber: '',
      fullName: '',
      dob: '',
      gender: '',
      details: '',
    }

    if (!policyNumber.trim()) newErrors.policyNumber = 'Policy number is required'
    if (!fullName.trim()) newErrors.fullName = 'Full name is required'
    if (!dob.trim()) newErrors.dob = 'Date of birth is required'
    if (!gender.trim()) newErrors.gender = 'Gender is required'
    if (!details.trim()) newErrors.details = 'Incident details are required'

    setErrors(newErrors)
    return Object.values(newErrors).every((message) => !message)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return
    const existingDraft = getDraft()
    setDraft({
      claimType,
      policyNumber: policyNumber.trim(),
      fullName: fullName.trim(),
      dob,
      gender,
      details: details.trim(),
      ...(existingDraft?.claimType === claimType
        ? {
            permanentAddress: existingDraft.permanentAddress,
            zipCode: existingDraft.zipCode,
            emailAddress: existingDraft.emailAddress,
            phoneNumber: existingDraft.phoneNumber,
          }
        : {}),
    })
    navigate('/contact')
  }

  // DropDownList opens with Alt+Down. Cancel the default page-scroll so the
  // popup stays in view on narrow layouts (per Syncfusion patterns).
  const cancelDdlArrowScroll = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault()
    }
  }

  return (
    <div className="claim">
      <main className="claim__body">
        <aside className="claim__aside">
          <div className="claim__progress" aria-label="Step 1 of 2">
            <span className="claim__progress-step claim__progress-step--active" />
            <span className="claim__progress-step" />
          </div>
          <div className="claim__progress-label">1 of 2</div>

          <img
            className="claim__illustration"
            src={meta.illustration}
            alt={`${meta.label} illustration`}
          />
        </aside>

        <form className="claim__form" onSubmit={onSubmit} noValidate>
          <h1 className="claim__heading">{meta.label}</h1>
          <p className="claim__sub">
            Step 2 of 5 — these details are used to pre-fill the claim PDF in the next step.
          </p>

          <div className="claim__grid">
            <div className="claim__field">
              <label className="claim__field-label" htmlFor="claim-policy-number">
                Policy number <span className="contact__required">*</span>
              </label>
              <TextBoxComponent
                id="claim-policy-number"
                placeholder="e.g. POL-2026-001234"
                value={policyNumber}
                change={(e: { value?: string | number }) => {
                  const value = e.value == null ? '' : String(e.value)
                  setPolicyNumber(value)
                  updateClaimForm({ policyNumber: value })
                  clearFieldError('policyNumber')
                }}
                floatLabelType="Never"
                cssClass={errors.policyNumber ? 'e-error' : ''}
              />
              {errors.policyNumber && <span className="claim__error" role="alert">{errors.policyNumber}</span>}
            </div>

            <div className="claim__field">
              <label className="claim__field-label" htmlFor="claim-full-name">
                Full name <span className="contact__required">*</span>
              </label>
              <TextBoxComponent
                id="claim-full-name"
                placeholder="As it appears on the policy"
                value={fullName}
                change={(e: { value?: string | number }) => {
                  const value = e.value == null ? '' : String(e.value)
                  setFullName(value)
                  updateClaimForm({ fullName: value })
                  clearFieldError('fullName')
                }}
                floatLabelType="Never"
                cssClass={errors.fullName ? 'e-error' : ''}
              />
              {errors.fullName && <span className="claim__error" role="alert">{errors.fullName}</span>}
            </div>

            <div className="claim__field">
              <label className="claim__field-label" htmlFor="claim-dob">
                Date of birth <span className="contact__required">*</span>
              </label>
              <DatePickerComponent
                id="claim-dob"
                placeholder="Choose a date"
                value={dob ? new Date(dob) : undefined}
                format="dd-MM-yyyy"
                change={(e) => {
                  const value = e.value instanceof Date && !isNaN(e.value.getTime())
                    ? e.value.toISOString().slice(0, 10)
                    : ''
                  setDob(value)
                  updateClaimForm({ dob: value })
                  clearFieldError('dob')
                }}
                floatLabelType="Never"
                cssClass={errors.dob ? 'e-error' : ''}
              />
              {errors.dob && <span className="claim__error" role="alert">{errors.dob}</span>}
            </div>

            <div className="claim__field" onKeyDown={cancelDdlArrowScroll}>
              <label className="claim__field-label" htmlFor="claim-gender">
                Gender <span className="contact__required">*</span>
              </label>
              <DropDownListComponent
                id="claim-gender"
                dataSource={GENDER_OPTIONS}
                fields={{ text: 'text', value: 'id' }}
                value={gender}
                placeholder="Select…"
                change={(e: { value?: string | number | null }) => {
                  const value = e.value == null ? '' : String(e.value)
                  setGender(value)
                  updateClaimForm({ gender: value })
                  clearFieldError('gender')
                }}
                floatLabelType="Never"
                cssClass={errors.gender ? 'e-error' : ''}
              />
              {errors.gender && <span className="claim__error" role="alert">{errors.gender}</span>}
            </div>

            <div className="claim__field claim__field--full">
              <div className="claim__field-label-wrapper">
                <label className="claim__field-label" htmlFor="claim-details">
                  {meta.incident}
                </label> <span className="contact__required">*</span>
              </div>
              <TextBoxComponent
                id="claim-details"
                multiline
                placeholder="Describe what happened, when, and any other parties involved."
                value={details}
                change={(e: { value?: string | number }) => {
                  const value = e.value == null ? '' : String(e.value)
                  setDetails(value)
                  updateClaimForm({ details: value })
                  clearFieldError('details')
                }}
                floatLabelType="Never"
                cssClass={errors.details ? 'e-error' : ''}
                htmlAttributes={{ rows: '5' }}
              />
              {errors.details && <span className="claim__error" role="alert">{errors.details}</span>}
            </div>
          </div>

          <div className="claim__actions">
            <div className="claim__action-buttons">
              <ButtonComponent
                cssClass="e-outline"
                onClick={(e: any) => {
                  e.preventDefault();
                  navigate('/templates');
                }}
                aria-label="Back to claim type"
              >
                <span className="e-btn-icon" aria-hidden="true">
                  <ArrowLeft size={16} />
                </span>
                <span>Back</span>
              </ButtonComponent>
              <ButtonComponent
                isPrimary
                type="submit"
              >
                Continue
              </ButtonComponent>
            </div>
          </div>
        </form>
      </main>
    </div>
  )
}
