export type RequiredField = 'documentNumber' | 'validTo';

export type LegalDocument = {
  documentType: string;
  translation: string;
  maxAttachments: 1 | 2;
  requiredFields: RequiredField[];
};

export type PrimaryDocument = Pick<LegalDocument, 'documentType' | 'translation'> &
  Partial<Pick<LegalDocument, 'maxAttachments' | 'requiredFields'>>;

export type DocumentData = {
  files: string[];
  documentNumber: string;
  validTo: string;
};

export type AdditionalRow = {
  document: LegalDocument | null;
  data: DocumentData;
};

const primaryDocumentTypes: Record<string, string> = {
  residenceCard: 'residencyCardWithAnAccessToTheJobMarket',
  residenceCardDecision: 'purchaseDecisionForResidencyCard',
  redStamp: 'stampForSubmittingDocumentsOnKp',
  visa: 'passportVisaPage',
  passport: 'passport',
};

export function mapDocuments(response: { documents: LegalDocument[] }): LegalDocument[] {
  return response.documents.map(document => ({ ...document }));
}

export function resolvePrimaryDocument(
  document: PrimaryDocument,
  documents: LegalDocument[],
): LegalDocument {
  const type = primaryDocumentTypes[document.documentType] ?? document.documentType;
  const rules = documents.find(item => item.documentType === type);
  return {
    ...document,
    maxAttachments: rules?.maxAttachments ?? document.maxAttachments ?? 1,
    requiredFields: rules?.requiredFields ?? document.requiredFields ?? [],
  };
}

export function createDocumentData(): DocumentData {
  return { files: [], documentNumber: '', validTo: '' };
}

export function selectAdditionalDocument(
  row: AdditionalRow,
  documents: LegalDocument[],
  documentType: string,
): AdditionalRow {
  const document = documents.find(item => item.documentType === documentType) ?? null;
  return {
    document,
    data: document?.documentType === row.document?.documentType
      ? row.data
      : createDocumentData(),
  };
}

export function getLegalDocumentErrors(document: LegalDocument, data: DocumentData) {
  const errors: Partial<Record<keyof DocumentData, string>> = {};
  if (!data.files.length || data.files.length > document.maxAttachments) {
    errors.files = 'missingAdditionalDocumentFile';
  }
  if (document.requiredFields.includes('documentNumber') && !data.documentNumber.trim()) {
    errors.documentNumber = 'missingLegalDocumentNumber';
  }
  if (document.requiredFields.includes('validTo') && !data.validTo) {
    errors.validTo = 'missingLegalDocumentValidTo';
  }
  return errors;
}

export function renderAdditionalRow(row: AdditionalRow) {
  return {
    selectedDocumentType: row.document?.documentType ?? null,
    valid: !row.document || !Object.keys(getLegalDocumentErrors(row.document, row.data)).length,
  };
}

export function getUploadFields(document: LegalDocument) {
  return {
    documentNumber: document.requiredFields.includes('documentNumber'),
    validTo: document.requiredFields.includes('validTo'),
  };
}
