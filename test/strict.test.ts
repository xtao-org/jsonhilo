import {JsonLow} from '../JsonLow.js'
import {JsonHigh} from '../JsonHigh.js'
import {Ecma404} from '../Ecma404.js'

import test from 'node:test'
import assert from "node:assert"

// https://github.com/xtao-org/jsonhilo/issues/17
// {"rate":} finishes without an error, including with the Ecma404 adapter. This conflicts with the adapter’s documented strict-validation purpose.
test('{"rate":} fails', () => {
  const stream = JsonHigh({})

  assert.throws(() => {
    stream.chunk(`
      {"rate":}
    `)

    stream.end()
  })
})

test('{"rate":"x",} passes', () => {
  const stream = JsonHigh({})

  assert.doesNotThrow(() => {
    stream.chunk(`
      {"rate":"x",}
    `)

    stream.end()
  })
})
test('{"rate":"x","b"} fails', () => {
  const stream = JsonHigh({})

  assert.throws(() => {
    stream.chunk(`
      {"rate":"x","b"}
    `)

    stream.end()
  })
})

// https://github.com/xtao-org/jsonhilo/issues/16
// With JsonLow alone, [1,2] reconstructs correctly. With JsonLow(Ecma404(...)), it reconstructs as [12], without reporting an error. This is especially important because the output remains valid JSON but means something different.
test('[1,2] reconstructs correctly via Ecma404', () => {
  let reconstructed = ''
  const stream = JsonLow(Ecma404({
    openNumber(n: number) {
      reconstructed += String.fromCodePoint(n)
    },
    openArray() {
      reconstructed += '['
    },
    closeArray() {
      reconstructed += ']'
    },
    comma() {
      reconstructed += ','
    },
  }))

  const str = "[1,2]"
  const codePoints = [...str].map(c => c.codePointAt(0))
  for (let i = 0; i < codePoints.length; ++i) {
    stream.codePoint(codePoints[i]!)
  }
  stream.end()

  assert.equal(str, reconstructed)
})