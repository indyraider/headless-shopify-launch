import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isMeasurementId } from './analytics.ts';

test('only a G- id of letters and digits is accepted', () => {
  assert.equal(isMeasurementId('G-ABC123XYZ9'), true);
  for (const v of [undefined, '', 'G-', 'UA-123', "G-A');alert(1);('", 'G-AB CD', ' G-ABC']) assert.equal(isMeasurementId(v), false);
});
