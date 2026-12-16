export type RejectionContext = {
  scheme: string;
  status: string;
  stage: string;
  reason: string;
  documentContext: string;
};

type Issue = {
  category: string;
  meaning: string;
  check: string[];
  actions: string[];
  questions: string[];
  prevention: string[];
};

const rules: Array<{ pattern: RegExp; issue: Issue }> = [
  {
    pattern: /income|annual income|family income|income certificate|income limit|income mismatch|income exceeded/i,
    issue: {
      category: 'Income condition or income-certificate issue',
      meaning: 'The remark appears to relate to the income amount, income limit, income certificate, its validity period, or a mismatch between the certificate and the application.',
      check: [
        'Compare the income value entered in the application with the value printed on the certificate.',
        'Check the scheme guideline for the correct income ceiling, assessment period and accepted certificate format.',
        'Check whether the certificate was issued by the authority named in the scheme instructions and whether it is still valid.'
      ],
      actions: [
        'If the application entry is incorrect, ask the institute or portal helpdesk whether the entry can be corrected in the current application stage.',
        'If the certificate itself contains an error or has expired, request a corrected or renewed certificate from the issuing authority. Do not edit the certificate yourself.',
        'Keep the portal remark and the relevant official scheme clause when contacting the nodal officer.'
      ],
      questions: [
        'Is the issue the income amount, the certificate format, the issuing authority, or the validity date?',
        'Which income period and certificate format does this scheme accept?',
        'Is the application currently open for correction or reverification?'
      ],
      prevention: ['Use the exact income period and limit stated in the current scheme guideline.', 'Check certificate validity and issuing authority before submitting.']
    }
  },
  {
    pattern: /caste|community|category|sub.?caste|sc|st|obc|ews|minority/i,
    issue: {
      category: 'Category or community-certificate issue',
      meaning: 'The remark may concern the category selected in the application or a mismatch in the community/category certificate.',
      check: [
        'Compare the category selected in the application with the category recorded on the certificate.',
        'Check whether the scheme accepts that category and whether it requires a particular certificate format or issuing authority.',
        'Check the certificate name, issuing authority, date and validity details.'
      ],
      actions: [
        'If the application category was selected incorrectly, ask the institute or portal helpdesk about the permitted correction process.',
        'If the certificate has an error, request correction from the issuing authority rather than modifying the document.',
        'Confirm the scheme-specific category conditions from the official notification.'
      ],
      questions: [
        'Which category field or certificate detail is not matching?',
        'Does the scheme require a central-format or state-format certificate?',
        'Can the category field be corrected at this verification stage?'
      ],
      prevention: ['Select only the category supported by the applicant’s official records.', 'Use the certificate format and authority specified by the scheme.']
    }
  },
  {
    pattern: /bank|account|ifsc|pfms|payment|beneficiar|aadhaar.?seeding|dbt|npc[i]?|name mismatch.*bank/i,
    issue: {
      category: 'Bank, beneficiary or payment-validation issue',
      meaning: 'The remark appears to concern the beneficiary bank account, account-holder details, IFSC, Aadhaar seeding or payment validation.',
      check: [
        'Read the exact bank or PFMS status; distinguish account validation failure from a payment that is merely pending.',
        'Compare the account-holder name and bank details with the details entered in the official application, without sharing account numbers in this checker.',
        'Check the bank’s current instructions for DBT/Aadhaar seeding or account status where the portal specifically requires it.'
      ],
      actions: [
        'Contact the bank through its official channel to confirm account status and any required DBT or seeding steps.',
        'Ask the institute or scheme helpdesk which field failed validation and whether an update is allowed at this stage.',
        'Do not post account numbers, IFSC, Aadhaar numbers, OTPs or full passbook images in public messages.'
      ],
      questions: [
        'Is the failure related to account-holder name, account status, IFSC, Aadhaar seeding or PFMS validation?',
        'Does the portal allow bank-detail correction at the current stage?',
        'What confirmation from the bank is required, if any?'
      ],
      prevention: ['Check beneficiary details carefully in the official portal.', 'Use only the secure official portal and bank channels for sensitive financial information.']
    }
  },
  {
    pattern: /name mismatch|name differs|spelling mismatch|date of birth|dob mismatch|father.?s name|mother.?s name|personal detail mismatch/i,
    issue: {
      category: 'Personal-details mismatch',
      meaning: 'The remark suggests that one or more identity or personal-detail fields may differ across the application and supporting documents.',
      check: [
        'Identify the exact field named in the portal remark: applicant name, date of birth, parent/guardian name or another detail.',
        'Compare the same field across the application and the relevant official document.',
        'Do not assume which record is wrong until the mismatch is identified.'
      ],
      actions: [
        'Ask the institute which source document is being treated as the reference record.',
        'If an official document contains an error, contact its issuing authority for a correction or reissue.',
        'If the application entry is wrong, ask whether the portal permits correction at the current stage.'
      ],
      questions: [
        'Which exact field is mismatching and between which two records?',
        'Which document is accepted as the authoritative source for correction?',
        'Can the field be corrected now, or is an official reissue required?'
      ],
      prevention: ['Enter names and dates exactly as they appear in the accepted source documents.', 'Review every field before final submission.']
    }
  },
  {
    pattern: /marks|percentage|cgpa|attendance|academic|year of study|course|semester|admission|bonafide|enrolment|enrollment/i,
    issue: {
      category: 'Academic, course or admission-condition issue',
      meaning: 'The remark appears related to academic performance, attendance, course details, year of study, admission status or institution proof.',
      check: [
        'Compare course, year, semester and institution details in the application with the current enrolment record.',
        'Check the scheme’s published academic, marks, attendance and admission conditions.',
        'Check whether the required marksheet, admission proof or bonafide certificate is for the correct academic year.'
      ],
      actions: [
        'Ask the institution’s scholarship section to identify the exact academic field or document that failed verification.',
        'If an institution-issued certificate or marksheet is incorrect, request a corrected official copy from the issuing institution.',
        'Confirm whether the scheme allows a correction, updated marksheet or additional admission proof.'
      ],
      questions: [
        'Is the issue related to marks, attendance, course type, admission date or institution recognition?',
        'Which academic year or semester is being checked?',
        'Which official document will satisfy the requirement?'
      ],
      prevention: ['Use current-year admission and academic records.', 'Check that the course and institution meet the scheme’s stated conditions.']
    }
  },
  {
    pattern: /document missing|missing document|not uploaded|document not found|required document|upload|attachment|incomplete document|certificate not attached/i,
    issue: {
      category: 'Missing or incomplete supporting document',
      meaning: 'The remark suggests that a required document was not attached, could not be opened, or was not available to the verifying officer.',
      check: [
        'Read the required-document list for the selected scheme and applicant category.',
        'Check the portal’s submitted-document list and upload status for the named document.',
        'Confirm that the file is readable, complete, correctly oriented and within the portal’s file-size/type limits.'
      ],
      actions: [
        'Obtain the missing document from the relevant institution or issuing authority.',
        'If the application is in a defect-correction stage, upload the document only through the official portal’s correction workflow.',
        'If the upload is already visible, ask the verifying officer whether it is unreadable, incomplete or attached under the wrong document field.'
      ],
      questions: [
        'Which exact document is missing or considered incomplete?',
        'Was the uploaded file received and opened by the verifying officer?',
        'Is a fresh upload permitted at this stage and by what deadline?'
      ],
      prevention: ['Use the scheme-specific checklist before final submission.', 'Open each uploaded file once to confirm that every page is legible.']
    }
  },
  {
    pattern: /signature|signatory|seal|stamp|qr|barcode|blur|blurry|illegible|unclear|cut.?off|cropped|expired|validity|date missing/i,
    issue: {
      category: 'Document quality, signature, seal or validity issue',
      meaning: 'The remark may concern the readability, completeness, signature/seal, date or validity of a supporting document.',
      check: [
        'Inspect the original for cut-off edges, faint text, blur, glare, missing pages or unreadable dates.',
        'Check whether the scheme requires an authorised signature, seal, QR verification or a document within a specific validity period.',
        'Do not assume that a scan-quality concern means the issuing document is invalid.'
      ],
      actions: [
        'If the scan is poor, create a clearer complete scan or photograph of the original and follow the portal’s permitted correction process.',
        'If a signature, seal or official field is genuinely missing, contact the issuing office for confirmation or reissue.',
        'For QR/barcode validation concerns, use the issuing authority’s official verification method.'
      ],
      questions: [
        'Is the defect in the original document or only in the uploaded scan?',
        'Which field, seal or signature is considered missing or unreadable?',
        'Will a clearer scan be accepted, or is reissue by the authority necessary?'
      ],
      prevention: ['Scan the full document in good light and check all edges before uploading.', 'Check date validity and required authentication in the scheme instructions.']
    }
  },
  {
    pattern: /duplicate|already applied|multiple application|multiple registration|same student|same beneficiary|otr/i,
    issue: {
      category: 'Possible duplicate application or registration issue',
      meaning: 'The remark may indicate that the portal has detected another application or registration associated with the applicant.',
      check: [
        'Check whether the remark refers to a duplicate application for the same scheme, duplicate registration or an earlier academic-year record.',
        'Do not create another registration or submit a second application to try to bypass the issue.',
        'Keep any application/registration identifiers private; share them only with the official helpdesk through a secure channel.'
      ],
      actions: [
        'Contact the scheme portal helpdesk or institute nodal officer and ask which record is treated as the active application.',
        'Follow the official procedure for duplicate-record clarification or correction.',
        'Do not delete, alter or fabricate records without instructions from the portal authority.'
      ],
      questions: [
        'Which record is treated as the duplicate and which one remains active?',
        'Is a duplicate declaration or official correction request required?',
        'What is the approved process to resolve the duplicate flag?'
      ],
      prevention: ['Use the existing official registration where applicable.', 'Check previous-year and current-year application records before starting a new submission.']
    }
  },
  {
    pattern: /fake|fraud|forged|tamper|suspect/i,
    issue: {
      category: 'Serious verification flag — official clarification required',
      meaning: 'The remark appears to involve a suspected authenticity or fraud-related flag. This checker cannot determine whether the allegation is correct.',
      check: [
        'Read the exact status and reason shown by the official portal.',
        'Preserve the original documents and relevant acknowledgement/communication.',
        'Do not attempt to edit, replace or re-upload a document to conceal or bypass the flag.'
      ],
      actions: [
        'Contact the institute, scheme nodal officer or official portal helpdesk through an authorised channel and request the specific basis and applicable procedure in writing.',
        'If a document contains an issuer-side error, ask the issuing authority for an official verification or correction.',
        'Follow only the formal clarification, grievance or review route communicated by the authority.'
      ],
      questions: [
        'Which exact document or data field triggered the flag?',
        'What official clarification or issuer verification is required?',
        'Which formal grievance or review procedure applies to this case?'
      ],
      prevention: ['Submit only genuine, unaltered documents issued by the relevant authority.', 'Keep original documents and official acknowledgements available.']
    }
  },
  {
    pattern: /institute|institution|college verification|nodal officer|district verification|state verification|ministry verification|pending at|awaiting verification|not forwarded|not verified|verification pending/i,
    issue: {
      category: 'Institution or authority verification stage',
      meaning: 'The remark may indicate that the application is waiting for action by the institution, district, state or ministry rather than a document defect that the student can fix directly.',
      check: [
        'Confirm the exact verification stage shown in the portal.',
        'Check whether the application is pending, returned as defected, rejected or simply awaiting officer action.',
        'Check the official correction or verification deadline for the current scheme and academic year.'
      ],
      actions: [
        'Contact the institution’s scholarship/nodal office with the application acknowledgement and ask whether any action is pending from the student.',
        'If the portal shows a defect, follow the correction instructions. If it only shows pending, do not submit duplicate applications.',
        'Escalate through the official scheme helpdesk or next nodal level if the published timeline has passed.'
      ],
      questions: [
        'Is any action required from the student, or is the file pending with the verifying authority?',
        'Which officer or department currently holds the application?',
        'What is the official deadline for this verification stage?'
      ],
      prevention: ['Check portal status periodically and retain acknowledgement details.', 'Respond to defect notices before their stated deadline.']
    }
  },
  {
    pattern: /ineligible|not eligible|eligibility|criteria not met|not satisfy|income limit exceeded|minimum marks|age limit|course not eligible|institution not eligible/i,
    issue: {
      category: 'Scheme eligibility-condition issue',
      meaning: 'The remark appears to concern one or more published eligibility conditions such as income, academic performance, course, institution, category or admission status.',
      check: [
        'Find the exact eligibility clause in the current official scheme notification.',
        'Compare the clause with the applicant’s actual details; distinguish a genuine condition mismatch from an incorrect data entry.',
        'Check whether the selected scheme and applicant category are correct.'
      ],
      actions: [
        'Ask the scheme or institute nodal officer to identify the exact clause that was not met.',
        'If the portal data is incorrect, ask whether a correction is permitted and what evidence is required.',
        'If the published condition is genuinely not met, do not submit inaccurate information; look for schemes whose criteria match the applicant.'
      ],
      questions: [
        'Which exact eligibility clause was not met?',
        'Which value or document was used to assess that condition?',
        'Is the decision based on incorrect portal data or on the published scheme rule?'
      ],
      prevention: ['Review all eligibility conditions before applying.', 'Use the official scheme notification rather than relying only on summaries.']
    }
  },
  {
    pattern: /server|technical|error|timeout|session|portal down|failed to submit|not responding|try again|application locked/i,
    issue: {
      category: 'Portal or technical issue',
      meaning: 'The remark may relate to a portal/session/upload problem rather than a scholarship eligibility decision.',
      check: [
        'Record the exact error wording and date/time of the attempt.',
        'Check whether the application acknowledgement or submission status changed before trying again.',
        'Check the official portal notice for maintenance or technical advisories.'
      ],
      actions: [
        'Try again using a stable connection and supported browser after confirming that no duplicate submission was created.',
        'Keep a screenshot of the error with personal identifiers hidden.',
        'Report repeated failures to the official portal helpdesk and include the time, page and non-sensitive error text.'
      ],
      questions: [
        'Was the application successfully submitted or did the portal fail before acknowledgement?',
        'Is there a current technical notice or known portal issue?',
        'Can the helpdesk confirm whether the application record was saved?'
      ],
      prevention: ['Avoid waiting until the final day to submit.', 'Save acknowledgements and screenshots of non-sensitive portal errors.']
    }
  }
];

function cleanInput(value: string, max: number): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ').trim().slice(0, max);
}

export function analyseRejectionLocally(context: RejectionContext): string {
  const scheme = cleanInput(context.scheme, 300);
  const status = cleanInput(context.status, 100);
  const stage = cleanInput(context.stage, 200);
  const reason = cleanInput(context.reason, 5000);
  const documentContext = cleanInput(context.documentContext, 1000);
  if (reason.length < 8) throw new Error('Enter the portal remark (at least 8 characters). Remove application IDs and personal numbers first.');

  const matched = rules.find((rule) => rule.pattern.test(reason));
  const issue = matched?.issue ?? {
    category: 'Unclear or scheme-specific portal remark',
    meaning: 'The wording does not match a common issue pattern confidently. It may be a scheme-specific code or an internal verification remark.',
    check: [
      'Read the full remark and the current application status exactly as displayed in the official portal.',
      'Check the selected scheme’s current notification, FAQ and correction instructions.',
      'Confirm whether the remark is asking the student to act or is describing an officer-side verification stage.'
    ],
    actions: [
      'Ask the institute or scheme nodal officer to explain the remark in writing and identify the exact rule or document involved.',
      'Do not upload a replacement document or create another application until the required action is clear.',
      'Use the official portal helpdesk if the institute cannot identify the meaning.'
    ],
    questions: [
      'What does this exact portal remark mean in this scheme?',
      'Which document, field or eligibility clause triggered it?',
      'Is any action required from the student, and what is the official deadline?'
    ],
    prevention: ['Keep copies of the submitted form and acknowledgement.', 'Use the scheme’s official notification and helpdesk for unclear messages.']
  };

  const statusLower = status.toLowerCase();
  const isDefected = /defect|returned for correction/.test(statusLower);
  const isRejected = /rejected/.test(statusLower) && !isDefected;
  const isFake = /fake/.test(statusLower);
  const isPending = /pending|hold|under process/.test(statusLower);
  const schemeMentionsNsp = /national scholarship portal|\bnsp\b/i.test(scheme) || /\bnsp\b/i.test(reason);

  let resubmission: string;
  if (isFake || /fake|fraud|forged|suspect/i.test(reason)) {
    resubmission = 'Do not assume that editing or uploading another file will reopen this record. Obtain the formal clarification/review route from the portal authority or nodal officer.';
  } else if (isDefected) {
    resubmission = schemeMentionsNsp
      ? 'For an NSP record explicitly marked Defected, the published NSP process describes correction by the student followed by resubmission for reverification. Confirm the exact correction window and permitted fields in the live portal before acting.'
      : 'A Defected/returned-for-correction status generally indicates that the portal expects a correction. Follow the exact scheme and portal instructions, and confirm the correction window before resubmitting.';
  } else if (isRejected) {
    resubmission = 'Rejected is different from Defected. Do not assume that changing a file and uploading it again will reopen the application. Ask the official nodal officer/helpdesk whether a review, grievance or appeal route exists for this scheme.';
  } else if (isPending) {
    resubmission = 'A Pending/On-hold status does not by itself mean that the student should submit again. Confirm whether any student action is required and whether the application is still with an officer for verification.';
  } else {
    resubmission = 'The selected status does not clearly establish whether correction or resubmission is allowed. Confirm the exact status and current scheme-specific procedure with the official portal or nodal officer.';
  }

  const numbered = (items: string[]) => items.map((item, i) => `${i + 1}. ${item}`).join('\n');
  const bullets = (items: string[]) => items.map((item) => `• ${item}`).join('\n');

  return [
    'LOCAL RULE-BASED REVIEW — NO AI API USED',
    `Scheme: ${scheme || 'Not specified'}`,
    `Portal status: ${status || 'Not specified'}`,
    `Verification stage: ${stage || 'Not specified'}`,
    '',
    '1. PLAIN-LANGUAGE MEANING',
    issue.meaning,
    '',
    '2. LIKELY ISSUE CATEGORY',
    issue.category,
    matched ? 'A common wording pattern was found. Treat this as a clue, not a confirmed finding.' : 'No common wording pattern was recognised. The explanation below is a cautious fallback.',
    '',
    '3. WHAT TO CHECK FIRST',
    numbered(issue.check),
    ...(documentContext ? ['', 'Additional context you supplied', 'Use this context when speaking to the verifying officer: ' + documentContext.replace(/\d{6,}/g, '[number hidden]')] : []),
    '',
    '4. CORRECTIVE ACTIONS',
    numbered(issue.actions),
    '',
    '5. CAN THIS APPLICATION BE RESUBMITTED?',
    resubmission,
    '',
    '6. WHAT TO ASK THE INSTITUTE / NODAL OFFICER',
    numbered(issue.questions),
    '',
    '7. PREVENT THIS NEXT TIME',
    bullets(issue.prevention),
    '',
    'LIMITATIONS',
    'This is an offline keyword/rule-based explanation, not generative AI, official advice or a government decision. It can misclassify short or scheme-specific remarks. Confirm the exact rule, deadline and correction route in the current official scheme notification and portal. Do not share Aadhaar, OTR, application IDs, bank details, OTPs or passwords here.'
  ].join('\n');
}
