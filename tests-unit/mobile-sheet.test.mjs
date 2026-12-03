import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cycleMobileSheetStop,
  getMobileCameraBottomPadding,
  resolveSheetDragStop,
  resolveSheetStopOnMapInteract,
  stepMobileSheetStop,
} from '../src/utils/mobileSheet.ts';

test('cycleMobileSheetStop and stepMobileSheetStop transition cleanly across peek, half, and full', () => {
  assert.equal(cycleMobileSheetStop('peek'), 'half');
  assert.equal(cycleMobileSheetStop('half'), 'full');
  assert.equal(cycleMobileSheetStop('full'), 'peek');

  assert.equal(stepMobileSheetStop('peek', 'up'), 'half');
  assert.equal(stepMobileSheetStop('half', 'up'), 'full');
  assert.equal(stepMobileSheetStop('full', 'up'), 'full');
  assert.equal(stepMobileSheetStop('full', 'down'), 'half');
  assert.equal(stepMobileSheetStop('half', 'down'), 'peek');
  assert.equal(stepMobileSheetStop('peek', 'down'), 'peek');
});

test('resolveSheetDragStop respects 36px swipe threshold in both directions', () => {
  assert.equal(resolveSheetDragStop('peek', -20), 'peek');
  assert.equal(resolveSheetDragStop('peek', -42), 'half');
  assert.equal(resolveSheetDragStop('half', -50), 'full');
  assert.equal(resolveSheetDragStop('full', 45), 'half');
  assert.equal(resolveSheetDragStop('half', 40), 'peek');
});

test('resolveSheetStopOnMapInteract tucks half to peek while preserving peek and full (Review Focus #3)', () => {
  assert.equal(resolveSheetStopOnMapInteract('half'), 'peek');
  assert.equal(resolveSheetStopOnMapInteract('peek'), 'peek');
  assert.equal(resolveSheetStopOnMapInteract('full'), 'full');
});

test('getMobileCameraBottomPadding returns compact bottom padding for peek vs expanded stops and clamps on short landscape viewports', () => {
  assert.equal(getMobileCameraBottomPadding('peek'), 116);
  assert.equal(getMobileCameraBottomPadding('half'), 300);
  assert.equal(getMobileCameraBottomPadding('full'), 360);
  assert.ok(getMobileCameraBottomPadding('half', 390) <= 170);
  assert.ok(getMobileCameraBottomPadding('full', 390) <= 170);
});
