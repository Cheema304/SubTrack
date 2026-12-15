/**
 * Vitest global test setup.
 * Extends expect with @testing-library/jest-dom matchers.
 * Polyfills jsdom limitations.
 */

import '@testing-library/jest-dom'

// jsdom does not implement HTMLDialogElement.showModal / close.
// Polyfill so components using native <dialog> work in tests.
if (typeof HTMLDialogElement !== 'undefined') {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
    }
  }
}
