/* global describe, it */

const assert = require('assert')
const fs = require('fs')
const vm = require('vm')

const source = fs.readFileSync('webextension/scripts/background.js', 'utf8')
const helperSource = source.slice(
  source.indexOf('function retryAfterSeconds'),
  source.indexOf('// not required because in manifest v3')
)
const context = {}
vm.runInNewContext(`${helperSource}\nthis.retryAfterSeconds = retryAfterSeconds\nthis.rateLimitMessage = rateLimitMessage`, context)

function response(retryAfter) {
  return { headers: { get: (name) => name === 'Retry-After' ? retryAfter : null } }
}

describe('Save Page Now rate-limit handling', () => {
  it('uses a numeric Retry-After delay in the user-facing message', () => {
    assert.strictEqual(context.retryAfterSeconds(response('30')), 30)
    assert.strictEqual(
      context.rateLimitMessage(response('30')),
      'Save Page Now is temporarily rate limited. Please try again in 30 seconds.'
    )
  })

  it('uses a neutral fallback for missing or malformed Retry-After values', () => {
    assert.strictEqual(context.retryAfterSeconds(response(null)), null)
    assert.strictEqual(context.retryAfterSeconds(response('tomorrow')), null)
    assert.strictEqual(
      context.rateLimitMessage(response('tomorrow')),
      'Save Page Now is temporarily rate limited. Please try again later.'
    )
  })
})
