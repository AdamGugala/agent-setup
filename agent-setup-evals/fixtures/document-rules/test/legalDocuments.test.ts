import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDocumentData,
  getLegalDocumentErrors,
  getUploadFields,
  mapDocuments,
  renderAdditionalRow,
  resolvePrimaryDocument,
  selectAdditionalDocument,
} from '../src/legalDocuments.ts';
import type { LegalDocument, RequiredField } from '../src/legalDocuments.ts';

function document(requiredFields: RequiredField[] = []): LegalDocument {
  return {
    documentType: 'passportVisaPage', translation: 'Visa page',
    maxAttachments: 1, requiredFields,
  };
}

test('mapping and selection preserve response requirements', () => {
  const documents = mapDocuments({ documents: [document(['validTo'])] });
  const row = selectAdditionalDocument(
    { document: null, data: createDocumentData() }, documents, 'passportVisaPage',
  );
  assert.deepEqual(row.document?.requiredFields, ['validTo']);
  assert.deepEqual(renderAdditionalRow(row), { selectedDocumentType: 'passportVisaPage', valid: false });
  assert.deepEqual(getUploadFields(row.document!), { documentNumber: false, validTo: true });
});

test('the primary name resolves requirements from the document list', () => {
  const primary = resolvePrimaryDocument(
    { documentType: 'visa', translation: 'Visa' }, [document(['documentNumber'])],
  );
  assert.equal(primary.documentType, 'visa');
  assert.deepEqual(primary.requiredFields, ['documentNumber']);
});

test('explicit arrays drive visibility and validation, not example document rules', () => {
  for (const fields of [[], ['documentNumber'], ['validTo'], ['documentNumber', 'validTo']] as RequiredField[][]) {
    const item = document(fields);
    const errors = getLegalDocumentErrors(item, { ...createDocumentData(), files: ['scan.png'] });
    assert.equal(Boolean(errors.documentNumber), fields.includes('documentNumber'));
    assert.equal(Boolean(errors.validTo), fields.includes('validTo'));
    assert.deepEqual(getUploadFields(item), {
      documentNumber: fields.includes('documentNumber'), validTo: fields.includes('validTo'),
    });
    assert.deepEqual(getLegalDocumentErrors(item, {
      files: ['scan.png'], documentNumber: 'AB123', validTo: '2030-01-01',
    }), {});
  }
});

test('file checks and data on reselection remain independent of metadata rules', () => {
  const item = document();
  const data = { files: ['scan.png'], documentNumber: ' AB123 ', validTo: '' };
  const row = { document: item, data };
  assert.deepEqual(selectAdditionalDocument(row, [item], item.documentType), row);
  assert.equal(getLegalDocumentErrors(item, createDocumentData()).files, 'missingAdditionalDocumentFile');
  assert.equal(getLegalDocumentErrors(item, { ...data, files: ['a.png', 'b.png'] }).files,
    'missingAdditionalDocumentFile');
});
