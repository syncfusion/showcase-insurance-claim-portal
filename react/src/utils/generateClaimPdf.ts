import {
  PdfDocument,
  PdfPageSettings,
  PdfMargins,
  PdfFontFamily,
  PdfFontStyle,
  PdfStringFormat,
  PdfTextAlignment,
  PdfVerticalAlignment,
  PdfBrush,
  PdfPen,
  PdfStandardFont,
  PdfGraphics,
  PdfCheckBoxField,
  PdfSignatureField,
  PdfTextBoxField,
} from '@syncfusion/ej2-pdf'
import type { PdfPage } from '@syncfusion/ej2-pdf'
import type { ClaimDraft } from '../state/claimDraft'
import { claimTypeLabel } from '../state/claimDraft'

// Visual constants kept here so the layout is easy to tweak without
// hunting through the drawing code below.
const PAGE_WIDTH = 595.28 // A4 portrait, in points
const PAGE_HEIGHT = 841.89
const MARGIN_X = 50
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2

const COLOR_TEXT: [number, number, number] = [12, 10, 28]
const COLOR_MUTED: [number, number, number] = [110, 105, 122]
const COLOR_HEADER_BG: [number, number, number] = [239, 239, 239]
const COLOR_FIELD_RULE: [number, number, number] = [75, 75, 75]
const COLOR_RULE: [number, number, number] = [215, 215, 215]

const formatDate = (iso: string): string => {
  // Render YYYY-MM-DD as the user-typed ISO so we never silently re-format
  // a partial date the user is mid-way through entering.
  if (!iso) return '-'
  const [year, month, day] = iso.split('-')
  if (!year || !month || !day) return iso
  return `${month}/${day}/${year}`
}

const formatGender = (g: string): string => {
  if (!g) return '-'
  return g.charAt(0).toUpperCase() + g.slice(1).replace(/-/g, ' ')
}

const safe = (s: string | undefined, fallback = '-'): string => {
  if (s === undefined || s === null) return fallback
  const trimmed = s.trim()
  return trimmed.length > 0 ? trimmed : fallback
}

interface FieldRow {
  fieldName: string
  label: string
  value: string
  height?: number
}

const buildPolicyHolderRows = (draft: ClaimDraft): FieldRow[] => [
  { fieldName: 'policyNumber', label: 'Policy no:', value: safe(draft.policyNumber) },
  { fieldName: 'fullName', label: 'Full name:', value: safe(draft.fullName) },
  { fieldName: 'gender', label: 'Gender:', value: formatGender(draft.gender) },
  { fieldName: 'dateOfBirth', label: 'Date of birth\n(MM/dd/yyyy):', value: formatDate(draft.dob), height: 40 },
]

const buildAddressRows = (draft: ClaimDraft): FieldRow[] => [
  { fieldName: 'permanentAddress', label: 'Permanent address:', value: safe(draft.permanentAddress) },
  { fieldName: 'zipCode', label: 'Zip code:', value: safe(draft.zipCode) },
  { fieldName: 'emailAddress', label: 'Email address:', value: safe(draft.emailAddress) },
  { fieldName: 'phoneNumber', label: 'Phone number:', value: safe(draft.phoneNumber) },
]

const buildAdditionalRows = (draft: ClaimDraft): FieldRow[] => [
  {
    fieldName: 'claimType',
    label: `${claimTypeLabel(draft.claimType)} claim:`,
    value: claimTypeLabel(draft.claimType).toUpperCase(),
  },
]

const buildContinuationRows = (draft: ClaimDraft): FieldRow[] => [
  // { fieldName: 'idProof', label: 'ID proof:', value: '' },
  {
    fieldName: 'damageDetails',
    label: draft.claimType === 'life' ? 'Claim details:' : 'Damage details:',
    value: safe(draft.details),
    height: 40,
  },
]

const ACKNOWLEDGEMENT_TERMS: [string, string][] = [
  ['I understand that I must file the claim within the time limit specified in my insurance', 'policy.'],
  ['I certify that all information provided on this claim form is true and complete to the best', 'of my knowledge.'],
  ['I agree to cooperate fully with the insurance provider in the investigation of the claim,', 'including providing additional information or documentation as requested.'],
  ['I understand that the insurance provider may deny or delay the claim if any information', 'provided is found to be false or misleading.'],
  ['I authorize the insurance provider to obtain any necessary information related to the', 'claim, including medical records, police reports, or other documentation.'],
  ['I agree to provide any assistance needed by the insurance provider to pursue', 'subrogation against any responsible parties.'],
  ['I understand that any payment made by the insurance provider will be made in', 'accordance with the terms of my insurance policy.'],
]

export const generateClaimPdf = async (
  draft: ClaimDraft,
): Promise<Blob> => {
  const settings = new PdfPageSettings()
  settings.margins = new PdfMargins(40)
  settings.size = { width: PAGE_WIDTH, height: PAGE_HEIGHT }

  const doc = new PdfDocument()
  const pageOne = doc.addPage(settings)
  const pageTwo = doc.addPage(settings)
  const graphics = pageOne.graphics
  const continuationGraphics = pageTwo.graphics

  const sectionFont = doc.embedFont(
    PdfFontFamily.helvetica,
    11,
    PdfFontStyle.bold,
  )
  const labelFont = doc.embedFont(
    PdfFontFamily.helvetica,
    10,
    PdfFontStyle.regular,
  )
  const valueFont = doc.embedFont(
    PdfFontFamily.helvetica,
    10,
    PdfFontStyle.regular,
  )
  const bodyFont = doc.embedFont(
    PdfFontFamily.helvetica,
    9,
    PdfFontStyle.regular,
  )
  const smallFont = doc.embedFont(
    PdfFontFamily.helvetica,
    8,
    PdfFontStyle.italic,
  )
  const heroFont = doc.embedFont(
    PdfFontFamily.helvetica,
    20,
    PdfFontStyle.bold,
  )
  const formTitleFont = doc.embedFont(
    PdfFontFamily.helvetica,
    13,
    PdfFontStyle.bold,
  )
  const acknowledgementFont = doc.embedFont(
    PdfFontFamily.helvetica,
    9,
    PdfFontStyle.bold,
  )

  const text = new PdfBrush({ r: COLOR_TEXT[0], g: COLOR_TEXT[1], b: COLOR_TEXT[2] })
  const muted = new PdfBrush({
    r: COLOR_MUTED[0],
    g: COLOR_MUTED[1],
    b: COLOR_MUTED[2],
  })
  const headerBg = new PdfBrush({
    r: COLOR_HEADER_BG[0],
    g: COLOR_HEADER_BG[1],
    b: COLOR_HEADER_BG[2],
  })
  const rulePen = new PdfPen(
    { r: COLOR_RULE[0], g: COLOR_RULE[1], b: COLOR_RULE[2] },
    0.5,
  )
  const addTextField = (targetPage: PdfPage) => (
    name: string,
    bounds: { x: number; y: number; width: number; height: number },
    value: string,
  ) => {
    doc.form.add(new PdfTextBoxField(targetPage, name, bounds, {
      toolTip: name,
      text: value,
      color: { r: COLOR_TEXT[0], g: COLOR_TEXT[1], b: COLOR_TEXT[2] },
      backColor: { r: 255, g: 255, b: 255 },
      borderColor: { r: 255, g: 255, b: 255 },
      font: valueFont,
    }))
  }
  const addPageOneField = addTextField(pageOne)
  const addPageTwoField = addTextField(pageTwo)

  const centerAlign = new PdfStringFormat(
    PdfTextAlignment.center,
    PdfVerticalAlignment.middle,
  )
  const leftAlign = new PdfStringFormat(
    PdfTextAlignment.left,
    PdfVerticalAlignment.middle,
  )
  const brandY = 30
  graphics.drawString(
    'CUBEFLAKES',
    heroFont,
    { x: MARGIN_X, y: brandY, width: CONTENT_WIDTH, height: 26 },
    text,
    centerAlign,
  )
  graphics.drawString(
    'Self-service insurance claim portal',
    smallFont,
    { x: MARGIN_X, y: brandY + 30, width: CONTENT_WIDTH, height: 14 },
    muted,
    centerAlign,
  )
  graphics.drawString(
    `Claim Form for ${claimTypeLabel(draft.claimType)}`,
    formTitleFont,
    { x: MARGIN_X, y: brandY + 54, width: CONTENT_WIDTH, height: 20 },
    text,
    centerAlign,
  )
  graphics.drawString(
    '(TO BE FILLED AND SIGNED BY OWNER OF INSURANCE)',
    bodyFont,
    { x: MARGIN_X, y: brandY + 81, width: CONTENT_WIDTH, height: 14 },
    muted,
    centerAlign,
  )
  graphics.drawString(
    '(Issuance of this form is not to be taken as an admission of liability. Please answer to all the questions fully)',
    bodyFont,
    { x: MARGIN_X, y: brandY + 99, width: CONTENT_WIDTH, height: 26 },
    muted,
    centerAlign,
  )

  const policyRows = buildPolicyHolderRows(draft)
  let cursorY = drawSection(
    graphics,
    'Details for Policy Holder',
    sectionFont,
    text,
    headerBg,
    brandY + 145,
    rulePen,
  )
  cursorY = drawFieldTable(graphics, policyRows, labelFont, text, cursorY, addPageOneField)

  const addressRows = buildAddressRows(draft)
  cursorY = drawSection(
    graphics,
    'Address Information',
    sectionFont,
    text,
    headerBg,
    cursorY + 18,
    rulePen,
  )
  cursorY = drawFieldTable(graphics, addressRows, labelFont, text, cursorY, addPageOneField)

  const additionalRows = buildAdditionalRows(draft)
  cursorY = drawSection(
    graphics,
    'Additional Details',
    sectionFont,
    text,
    headerBg,
    cursorY + 18,
    rulePen,
  )
  drawFieldTable(graphics, additionalRows, labelFont, text, cursorY, addPageOneField)

  drawFieldTable(
    continuationGraphics,
    buildContinuationRows(draft),
    labelFont,
    text,
    62,
    addPageTwoField,
  )

  doc.form.add(new PdfCheckBoxField(
    'acknowledgement',
    { x: MARGIN_X + 2, y: 194, width: 13, height: 13 },
    pageTwo,
    {
      toolTip: 'I acknowledge and agree to the insurance claim terms and conditions.',
      color: { r: COLOR_TEXT[0], g: COLOR_TEXT[1], b: COLOR_TEXT[2] },
      backColor: { r: 255, g: 255, b: 255 },
      borderColor: { r: COLOR_TEXT[0], g: COLOR_TEXT[1], b: COLOR_TEXT[2] },
      checked: false,
    },
  ))
  continuationGraphics.drawString(
    'By signing below, I acknowledge and agree to the following terms and conditions for',
    bodyFont,
    { x: MARGIN_X + 22, y: 191, width: CONTENT_WIDTH - 22, height: 14 },
    text,
    leftAlign,
  )
  continuationGraphics.drawString(
    'submitting an insurance claim:',
    bodyFont,
    { x: MARGIN_X + 22, y: 205, width: CONTENT_WIDTH - 22, height: 14 },
    text,
    leftAlign,
  )

  let termsY = 242
  ACKNOWLEDGEMENT_TERMS.forEach((lines, index) => {
    continuationGraphics.drawString(
      `${index + 1}.`,
      bodyFont,
      { x: MARGIN_X + 3, y: termsY, width: 18, height: 14 },
      text,
      leftAlign,
    )
    lines.forEach((line, lineIndex) => {
      continuationGraphics.drawString(
        line,
        bodyFont,
        { x: MARGIN_X + 23, y: termsY + lineIndex * 14, width: CONTENT_WIDTH - 28, height: 14 },
        text,
        leftAlign,
      )
    })
    termsY += lines.length * 14 + 3
  })

  const today = new Date().toLocaleDateString('en-US')
  continuationGraphics.drawString(
    'Insured name:',
    labelFont,
    { x: MARGIN_X, y: 616, width: 78, height: 20 },
    text,
    leftAlign,
  )
  addPageTwoField('insuredName', {
    x: MARGIN_X + 82,
    y: 613,
    width: 175,
    height: 22,
  }, safe(draft.fullName))
  continuationGraphics.drawLine(
    new PdfPen({ r: COLOR_FIELD_RULE[0], g: COLOR_FIELD_RULE[1], b: COLOR_FIELD_RULE[2] }, 0.6),
    { x: MARGIN_X + 82, y: 638 },
    { x: MARGIN_X + 257, y: 638 },
  )
  continuationGraphics.drawString(
    'Date:',
    labelFont,
    { x: MARGIN_X, y: 666, width: 38, height: 20 },
    text,
    leftAlign,
  )
  addPageTwoField('acknowledgementDate', {
    x: MARGIN_X + 42,
    y: 663,
    width: 150,
    height: 22,
  }, today)
  continuationGraphics.drawLine(
    new PdfPen({ r: COLOR_FIELD_RULE[0], g: COLOR_FIELD_RULE[1], b: COLOR_FIELD_RULE[2] }, 0.6),
    { x: MARGIN_X + 42, y: 688 },
    { x: MARGIN_X + 192, y: 688 },
  )
  continuationGraphics.drawString(
    'Signature/Thumb impression of Insured',
    acknowledgementFont,
    { x: MARGIN_X + 270, y: 697, width: CONTENT_WIDTH - 270, height: 16 },
    text,
    centerAlign,
  )
  doc.form.add(new PdfSignatureField(pageTwo, 'policyholderSignature', {
    x: MARGIN_X + 270,
    y: 603,
    width: CONTENT_WIDTH - 270,
    height: 82,
  }, {
    toolTip: 'Required policyholder signature. Click to draw, type, or upload a signature.',
    backColor: { r: 255, g: 255, b: 255 },
    borderColor: { r: COLOR_MUTED[0], g: COLOR_MUTED[1], b: COLOR_MUTED[2] },
  }))

  const footerDate = new Date().toLocaleDateString('en-US')
  graphics.drawString(
    `Generated by Cubeflakes - ${footerDate}`,
    smallFont,
    {
      x: MARGIN_X,
      y: PAGE_HEIGHT - 60,
      width: CONTENT_WIDTH,
      height: 14,
    },
    muted,
    centerAlign,
  )
  continuationGraphics.drawString(
    `Generated by Cubeflakes - ${footerDate}`,
    smallFont,
    { x: MARGIN_X, y: PAGE_HEIGHT - 60, width: CONTENT_WIDTH, height: 14 },
    muted,
    centerAlign,
  )

  const bytes = doc.save()
  const buffer = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(buffer).set(bytes)
  doc.destroy()
  return new Blob([buffer], { type: 'application/pdf' })
}

const SECTION_BAND_HEIGHT = 22

const drawSection = (
  graphics: PdfGraphics,
  title: string,
  sectionFont: PdfStandardFont,
  textBrush: PdfBrush,
  bg: PdfBrush,
  y: number,
  rulePen: PdfPen,
): number => {
  graphics.drawRectangle(
    { x: MARGIN_X, y, width: CONTENT_WIDTH, height: SECTION_BAND_HEIGHT },
    bg,
  )
  graphics.drawString(
    title,
    sectionFont,
    { x: MARGIN_X + 6, y, width: CONTENT_WIDTH - 12, height: SECTION_BAND_HEIGHT },
    textBrush,
    new PdfStringFormat(PdfTextAlignment.left, PdfVerticalAlignment.middle),
  )
  graphics.drawLine(
    rulePen,
    { x: MARGIN_X, y: y + SECTION_BAND_HEIGHT },
    { x: MARGIN_X + CONTENT_WIDTH, y: y + SECTION_BAND_HEIGHT },
  )
  return y + SECTION_BAND_HEIGHT
}

interface DrawTableOptions {
  fullWidth?: boolean
  minHeight?: number
}

const drawFieldTable = (
  graphics: PdfGraphics,
  rows: FieldRow[],
  labelFont: PdfStandardFont,
  textBrush: PdfBrush,
  startY: number,
  addTextField: (
    name: string,
    bounds: { x: number; y: number; width: number; height: number },
    value: string,
  ) => void,
  options: DrawTableOptions = {},
): number => {
  const labelColWidth = options.fullWidth ? 150 : 135
  const defaultRowHeight = options.fullWidth ? Math.max(28, options.minHeight ?? 28) : 30
  const fieldPen = new PdfPen(
    { r: COLOR_FIELD_RULE[0], g: COLOR_FIELD_RULE[1], b: COLOR_FIELD_RULE[2] },
    0.6,
  )
  let y = startY

  for (const row of rows) {
    const rowHeight = row.height ?? defaultRowHeight
    graphics.drawString(
      row.label,
      labelFont,
      {
        x: MARGIN_X + 4,
        y,
        width: labelColWidth - 12,
        height: rowHeight,
      },
      textBrush,
      new PdfStringFormat(
        PdfTextAlignment.left,
        PdfVerticalAlignment.middle,
      ),
    )
    const valueX = MARGIN_X + labelColWidth
    const valueWidth = CONTENT_WIDTH - labelColWidth
    addTextField(row.fieldName, {
      x: valueX,
      y: y + 2,
      width: valueWidth,
      height: rowHeight - 8,
    }, row.value)
    graphics.drawLine(
      fieldPen,
      { x: valueX, y: y + rowHeight - 3 },
      { x: MARGIN_X + CONTENT_WIDTH, y: y + rowHeight - 3 },
    )
    y += rowHeight
  }
  return y
}
