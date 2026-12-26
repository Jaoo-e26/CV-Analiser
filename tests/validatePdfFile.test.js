import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePdfFile } from '../src/services/validatePdfFile.js';

test('recusa arquivo inexistente ou não-PDF', () => {
  assert.match(validatePdfFile(null), /Nenhum arquivo/);
  assert.match(validatePdfFile({ name: 'cv.docx', type: 'application/msword', size: 100 }), /PDF válido/);
});

test('recusa arquivo vazio ou grande demais', () => {
  assert.match(validatePdfFile({ name: 'cv.pdf', type: 'application/pdf', size: 0 }), /vazio/);
  assert.match(validatePdfFile({ name: 'cv.pdf', type: 'application/pdf', size: 11 * 1024 * 1024 }), /10 MB/);
});

test('aceita PDF válido', () => {
  assert.equal(validatePdfFile({ name: 'cv.pdf', type: 'application/pdf', size: 1024 }), null);
});
