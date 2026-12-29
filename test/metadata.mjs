import assert from 'node:assert/strict';
import '@angular/compiler';
import { isStandalone } from '@angular/core';
import {
  InlineSVGComponent,
  InlineSVGDirective,
  InlineSVGModule,
} from '@helpcrunch/ng-inline-svg';

assert.equal(isStandalone(InlineSVGDirective), false);
assert.equal(isStandalone(InlineSVGComponent), false);
assert.equal(InlineSVGModule.forRoot().ngModule, InlineSVGModule);
