'use client';

import { createWorker } from 'tesseract.js';

type ProgressCallback = (message: string) => void;
type ReviewResult = { analysis: string; notice: string };

const MAX_PDF_PAGES = 4;

function detectDocumentType(text: string): { label: string; use: string; expected: string[] } {
  const t = text.toLowerCase();
  if (/income certificate|annual income|family income|tahsildar|revenue officer/.test(t)) {
    return { label: 'Income certificate (likely)', use: 'Used to document a student’s or family’s income for income-based scholarship conditions.', expected: ['issuing authority or department', 'income amount or income statement', 'issue date or validity period', 'certificate/reference number'] };
  }
  if (/caste certificate|community certificate|scheduled caste|scheduled tribe|backward class|category certificate/.test(t)) {
    return { label: 'Caste / community certificate (likely)', use: 'Used where a scholarship scheme has a notified caste or community category condition.', expected: ['issuing authority', 'community/category wording', 'issue date', 'certificate/reference number'] };
  }
  if (/marks card|marksheet|statement of marks|grade sheet|semester examination|board examination/.test(t)) {
    return { label: 'Academic marksheet (likely)', use: 'Used to support academic qualification, course, year or marks-related conditions.', expected: ['student or candidate name', 'institution or examination board', 'course/class and academic year', 'marks, grade or result'] };
  }
  if (/bonafide|bonafide certificate|study certificate|student certificate/.test(t)) {
    return { label: 'Bonafide / study certificate (likely)', use: 'Used to confirm that the applicant is enrolled at an educational institution.', expected: ['institution name', 'student identity/name field', 'course or class', 'issue date and authorised signatory'] };
  }
  if (/disability certificate|unique disability id|\budid\b|benchmark disability/.test(t)) {
    return { label: 'Disability certificate / UDID document (likely)', use: 'May be used for schemes with disability-related eligibility conditions.', expected: ['issuing medical authority', 'certificate or UDID reference', 'disability details as officially recorded', 'issue/validity details'] };
  }
  if (/bank passbook|account holder|savings account|bank statement|ifsc/.test(t)) {
    return { label: 'Bank document (likely)', use: 'May be requested for payment or beneficiary-account verification. Keep account and IFSC details masked when sharing.', expected: ['bank name', 'account-holder name', 'account details (keep masked)', 'branch or IFSC details (keep masked)'] };
  }
  if (/transfer certificate|school leaving certificate|tc no/.test(t)) {
    return { label: 'Transfer / school-leaving certificate (likely)', use: 'May support previous-school or admission-history verification.', expected: ['school/institution name', 'student name', 'date of leaving', 'authorised signatory or seal'] };
  }
  if (/aadhaar|unique identification authority/.test(t)) {
    return { label: 'Identity document detected', use: 'Identity documents contain highly sensitive information. Do not upload an unredacted copy; use the official portal’s secure upload process instead.', expected: ['Do not share identity numbers or QR/barcodes in this checker'] };
  }
  return { label: 'Document type not confidently identified', use: 'The extracted text does not contain enough clear clues to identify the document. Check the heading and issuing authority manually.', expected: ['document title', 'issuing authority', 'issue date', 'purpose-specific details'] };
}

function buildReport(text: string, purpose: string, confidence: number | null, source: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  const type = detectDocumentType(clean);
  const lower = clean.toLowerCase();
  const checks = [
    ['Document title / type', /certificate|marksheet|marks card|statement|passbook|bonafide|study certificate|udid/i.test(clean)],
    ['Issuing authority / institution', /issued by|department|authority|office of|university|college|school|board|tahsildar|revenue/i.test(clean)],
    ['Date / validity wording', /date|dated|valid|validity|academic year|issued on/i.test(clean)],
    ['Reference / certificate number wording', /certificate no|certificate number|reference no|serial no|registration no/i.test(clean)],
  ];
  const missing = checks.filter(([, found]) => !found).map(([label]) => label as string);
  const expectedNotFound = type.expected.filter((item) => {
    const tokens = item.toLowerCase().split(/[ /]+/).filter((x) => x.length > 3);
    return tokens.length > 0 && !tokens.some((token) => lower.includes(token));
  });
  const quality = clean.length < 60
    ? 'Very little readable text was extracted. The image may be blurry, faint, handwritten, rotated, or contain a scan that OCR cannot read.'
    : confidence !== null && confidence < 55
      ? 'OCR confidence is low. Review the original for blur, glare, rotation, faint printing or cut-off edges.'
      : 'A readable amount of text was extracted. This does not guarantee that every field or page was captured correctly.';
  const preview = clean.length > 1100 ? clean.slice(0, 1100) + '…' : clean || 'No readable text was extracted.';
  const missingLines = missing.length
    ? missing.map((x) => `• ${x}: not detected in the extracted text. This may be an OCR limitation; check the original document before concluding that it is absent.`).join('\n')
    : '• Common title, authority, date and reference cues were detected in the extracted text.';
  const expectedLines = expectedNotFound.length
    ? expectedNotFound.map((x) => `• ${x}: not clearly detected; verify manually against the original.`).join('\n')
    : '• The main text cues expected for this document type appear to be present in the OCR text.';
  return [
    '1. WHAT THIS DOCUMENT APPEARS TO BE',
    `${type.label}. ${source}. ${confidence === null ? '' : `Average OCR confidence: ${Math.round(confidence)}%.`}`,
    '',
    '2. WHAT IT IS GENERALLY USED FOR',
    type.use,
    `Selected purpose: ${purpose}.`,
    '',
    '3. WHAT I CAN READ',
    `Extracted text preview (sensitive identifiers are not repeated here):\n“${preview}”`,
    '',
    '4. READABILITY AND VISIBLE LIMITATIONS',
    quality,
    '',
    '5. FIELDS TO CHECK ON THE ORIGINAL',
    missingLines,
    expectedLines,
    '',
    '6. HOW TO FIX OR VERIFY',
    '• Compare every name, date, course, category and issuing-authority field with the original and the official portal requirements.',
    '• If a required field is genuinely missing or incorrect, request a corrected/reissued document from the issuing authority. Do not edit an official certificate yourself.',
    '• Upload only the redacted version to this checker. Submit the original only through the scholarship authority’s official secure portal when required.',
    '',
    '7. LIMITS OF THIS REVIEW',
    'This is local OCR and rule-based text guidance, not AI judgement or official verification. OCR can misread text and layout. It cannot authenticate a certificate, validate QR/barcodes, check government databases, determine scholarship eligibility or guarantee acceptance.'
  ].join('\n');
}

export async function reviewDocumentLocally(file: File, purpose: string, onProgress: ProgressCallback): Promise<ReviewResult> {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isImage = /^image\/(jpeg|png|webp)$/.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!isPdf && !isImage) throw new Error('Choose a PDF, JPG, PNG or WEBP file.');
  let text = '';
  let confidence: number | null = null;
  let source = 'Image OCR';

  if (isPdf) {
    onProgress('Reading PDF pages locally…');
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pageCount = Math.min(pdf.numPages, MAX_PDF_PAGES);
    const textParts: string[] = [];
    for (let pageNo = 1; pageNo <= pageCount; pageNo += 1) {
      const page = await pdf.getPage(pageNo);
      const content = await page.getTextContent();
      const pageText = content.items.map((item) => ('str' in item ? item.str : '')).join(' ');
      textParts.push(pageText);
    }
    text = textParts.join('\n').trim();
    if (text.length >= 60) {
      source = `PDF text layer extracted locally (${pageCount} page(s) read)`;
    } else {
      onProgress('Scanned PDF detected — preparing local OCR…');
      const worker = await createWorker('eng', 1, {
        logger: (message) => {
          if (message.status === 'recognizing text') onProgress(`Reading scanned PDF: ${Math.round(message.progress * 100)}%…`);
        }
      });
      try {
        const ocrParts: string[] = [];
        const scores: number[] = [];
        for (let pageNo = 1; pageNo <= pageCount; pageNo += 1) {
          onProgress(`Recognising text on PDF page ${pageNo} of ${pageCount}…`);
          const page = await pdf.getPage(pageNo);
          const viewport = page.getViewport({ scale: 1.6 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext('2d');
          if (!context) continue;
          await page.render({ canvasContext: context, viewport }).promise;
          const result = await worker.recognize(canvas);
          ocrParts.push(result.data.text);
          scores.push(result.data.confidence);
          canvas.width = 0;
          canvas.height = 0;
        }
        text = ocrParts.join('\n').trim();
        confidence = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
        source = `Scanned PDF OCR (${pageCount} page(s) read)`;
      } finally {
        await worker.terminate();
      }
    }
  } else {
    onProgress('Loading open-source OCR engine…');
    const worker = await createWorker('eng', 1, {
      logger: (message) => {
        if (message.status === 'recognizing text') onProgress(`Reading document: ${Math.round(message.progress * 100)}%…`);
      }
    });
    try {
      onProgress('Extracting printed text in this browser…');
      const result = await worker.recognize(file);
      text = result.data.text.trim();
      confidence = result.data.confidence;
    } finally {
      await worker.terminate();
    }
  }

  if (!text) throw new Error('No readable text was found. Try a clearer, well-lit scan or a PDF with selectable text.');
  onProgress('Checking document type and common fields…');
  return {
    analysis: buildReport(text, purpose, confidence, source),
    notice: 'Processed locally in this browser with open-source OCR. The document file was not uploaded to CampusPulse.'
  };
}
