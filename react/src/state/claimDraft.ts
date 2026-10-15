// Module-scoped handoff store between Step 2 (ClaimDetails) and Step 3
// (DocumentGeneration) and beyond. Lives outside React state so the same
// draft can be read by sibling pages without lifting state into a context.

export type ClaimTypeId = 'car' | 'home' | 'life'

export interface ClaimDraft {
  claimType: ClaimTypeId
  policyNumber: string
  fullName: string
  dob: string
  gender: string
  details: string
  /** Contact Information — Step 2 data */
  permanentAddress?: string
  zipCode?: string
  emailAddress?: string
  phoneNumber?: string
  /** Unix ms when the draft was created — useful for display in Step 3. */
  createdAt: number
}

export type ClaimFormValues = Pick<
  ClaimDraft,
  'policyNumber' | 'fullName' | 'dob' | 'gender' | 'details'
>

const CLAIM_TYPE_LABELS: Record<ClaimTypeId, string> = {
  car: 'Car',
  home: 'Home',
  life: 'Life',
}

export const claimTypeLabel = (id: ClaimTypeId): string =>
  CLAIM_TYPE_LABELS[id]

let current: ClaimDraft | null = null
const claimForms: Partial<Record<ClaimTypeId, ClaimFormValues>> = {}
const listeners = new Set<(draft: ClaimDraft | null) => void>()

const emit = () => {
  for (const listener of listeners) listener(current)
}

export const getDraft = (): ClaimDraft | null => current

export const getClaimFormValues = (claimType: ClaimTypeId): ClaimFormValues | null =>
  claimForms[claimType] ?? (current?.claimType === claimType ? current : null)

export const setClaimFormValues = (
  claimType: ClaimTypeId,
  values: ClaimFormValues,
): void => {
  claimForms[claimType] = values
}

export const setDraft = (draft: Omit<ClaimDraft, 'createdAt'>): ClaimDraft => {
  current = { ...draft, createdAt: Date.now() }
  emit()
  return current
}

export const updateDraft = (updates: Partial<Omit<ClaimDraft, 'createdAt'>>): void => {
  if (!current) return
  current = { ...current, ...updates }
  emit()
}

export const clearDraft = (): void => {
  current = null
  for (const claimType of Object.keys(claimForms) as ClaimTypeId[]) {
    delete claimForms[claimType]
  }
  emit()
}

export const subscribeDraft = (
  listener: (draft: ClaimDraft | null) => void,
): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
