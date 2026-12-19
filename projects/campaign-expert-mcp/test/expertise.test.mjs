import { test } from 'node:test';
import assert from 'node:assert/strict';
import expertise from '../../../dist/campaign-expert-mcp/expertise.js';

const { findProductType, PRODUCT_TYPES } = expertise;

test('matches product keywords at word start', () => {
  assert.equal(findProductType('Des baskets pour ados').id, 'fashion');
  assert.equal(findProductType('Nouvelle voiture électrique').id, 'automotive');
  assert.equal(findProductType('A wool scarf').id, 'general'); // "car" must not match "scarf"
});

test('an explicit product type wins over keywords', () => {
  assert.equal(findProductType('sneakers', 'sport').id, 'sport');
});

test('media shares total 100 for every product type', () => {
  for (const type of PRODUCT_TYPES) {
    assert.equal(type.media.reduce((sum, m) => sum + m.share, 0), 100, type.id);
  }
});
