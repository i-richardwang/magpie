import { crc32, deflateSync } from 'node:zlib'
import { describe, expect, test } from 'vitest'

import type { Image } from './png'
import { decodePng, encodePng } from './png'

/** An image of `width` by `height` whose every byte differs from its neighbours, so a filter that reads the wrong one shows. */
function noise(width: number, height: number): Image {
  const data = new Uint8Array(width * height * 4)
  for (let at = 0; at < data.length; at++) data[at] = (at * 37 + ((at * at) % 11) * 13) % 256
  return { width, height, data }
}

const paeth = (left: number, above: number, corner: number) => {
  const guess = left + above - corner
  const [a, b, c] = [Math.abs(guess - left), Math.abs(guess - above), Math.abs(guess - corner)]
  return a <= b && a <= c ? left : b <= c ? above : corner
}

/** A PNG of `image` without its alpha, each row written through the filter `filters` names for it, as an encoder may choose. */
function filteredPng(image: Image, filters: (row: number) => number) {
  const channels = 3
  const stride = image.width * channels
  const raw = new Uint8Array(stride * image.height)
  for (let pixel = 0; pixel < image.width * image.height; pixel++)
    raw.set(image.data.subarray(pixel * 4, pixel * 4 + 3), pixel * channels)
  const rows = new Uint8Array((stride + 1) * image.height)
  for (let y = 0; y < image.height; y++) {
    const filter = filters(y)
    rows[y * (stride + 1)] = filter
    for (let x = 0; x < stride; x++) {
      const value = raw[y * stride + x]!
      const left = x >= channels ? raw[y * stride + x - channels]! : 0
      const above = y > 0 ? raw[(y - 1) * stride + x]! : 0
      const corner = x >= channels && y > 0 ? raw[(y - 1) * stride + x - channels]! : 0
      const predicted = [0, left, above, (left + above) >> 1, paeth(left, above, corner)][filter]!
      rows[y * (stride + 1) + 1 + x] = (value - predicted + 256) % 256
    }
  }
  const chunk = (type: string, body: Uint8Array) => {
    const head = Buffer.alloc(8)
    head.writeUInt32BE(body.length, 0)
    head.write(type, 4, 'latin1')
    const tail = Buffer.alloc(4)
    tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0)
    return Buffer.concat([head, body, tail])
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(image.width, 0)
  header.writeUInt32BE(image.height, 4)
  header.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', new Uint8Array()),
  ])
}

describe('PNG', () => {
  test('reads back what it writes', () => {
    const image = noise(7, 5)
    expect(decodePng(encodePng(image))).toEqual(image)
  })

  test('undoes every filter a row may be written through, in colour without alpha', () => {
    const image = noise(6, 10)
    const opaque = { ...image, data: image.data.map((value, at) => (at % 4 === 3 ? 255 : value)) }
    expect(decodePng(filteredPng(opaque, (row) => row % 5))).toEqual(opaque)
  })

  test('refuses what is not a PNG', () => {
    expect(() => decodePng(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]))).toThrow('not a PNG')
  })
})
