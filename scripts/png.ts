import { crc32, deflateSync, inflateSync } from 'node:zlib'

// PNG as the browser writes a screenshot: eight bits a channel, colour with or without alpha,
// not interlaced. Read into the pixels the checks compare (geometry.ts, compare.ts) and written
// back for a reader to see what changed.

/** An image as rows of pixels, four bytes to each: red, green, blue and alpha. */
export interface Image {
  width: number
  height: number
  data: Uint8Array
}

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

/** The channels a pixel has in each colour type read here: colour, and colour with alpha. */
const CHANNELS: Record<number, number> = { 2: 3, 6: 4 }

/** The predictor of Paeth's filter: the neighbour, left, above or above-left, nearest their sum less the corner. */
function paeth(left: number, above: number, corner: number) {
  const guess = left + above - corner
  const toLeft = Math.abs(guess - left)
  const toAbove = Math.abs(guess - above)
  const toCorner = Math.abs(guess - corner)
  return toLeft <= toAbove && toLeft <= toCorner ? left : toAbove <= toCorner ? above : corner
}

/** Reads a PNG of eight-bit colour, with alpha or without, into its pixels. */
export function decodePng(file: Uint8Array): Image {
  const bytes = Buffer.from(file.buffer, file.byteOffset, file.byteLength)
  if (!bytes.subarray(0, 8).equals(SIGNATURE)) throw new Error('not a PNG')
  let width = 0
  let height = 0
  let channels = 0
  const compressed: Buffer[] = []
  for (let at = 8; at < bytes.length; ) {
    const length = bytes.readUInt32BE(at)
    const type = bytes.toString('latin1', at + 4, at + 8)
    const body = bytes.subarray(at + 8, at + 8 + length)
    if (type === 'IHDR') {
      width = body.readUInt32BE(0)
      height = body.readUInt32BE(4)
      const [depth, colour, , , interlace] = body.subarray(8, 13)
      channels = CHANNELS[colour ?? -1] ?? 0
      if (depth !== 8 || channels === 0 || interlace !== 0)
        throw new Error(`a PNG of depth ${depth}, colour type ${colour}, interlace ${interlace} is not read here`)
    } else if (type === 'IDAT') compressed.push(body)
    else if (type === 'IEND') break
    at += 12 + length
  }
  const filtered = inflateSync(Buffer.concat(compressed))
  const stride = width * channels
  const raw = new Uint8Array(stride * height)
  for (let y = 0; y < height; y++) {
    const filter = filtered[y * (stride + 1)]
    const from = y * (stride + 1) + 1
    const row = y * stride
    const above = row - stride
    // Each filter's loop on its own, as a screenshot is millions of bytes.
    if (filter === 0) raw.set(filtered.subarray(from, from + stride), row)
    else if (filter === 1)
      for (let x = 0; x < stride; x++)
        raw[row + x] = filtered[from + x]! + (x >= channels ? raw[row + x - channels]! : 0)
    else if (filter === 2)
      for (let x = 0; x < stride; x++) raw[row + x] = filtered[from + x]! + (y > 0 ? raw[above + x]! : 0)
    else if (filter === 3)
      for (let x = 0; x < stride; x++) {
        const left = x >= channels ? raw[row + x - channels]! : 0
        raw[row + x] = filtered[from + x]! + ((left + (y > 0 ? raw[above + x]! : 0)) >> 1)
      }
    else
      for (let x = 0; x < stride; x++) {
        const left = x >= channels ? raw[row + x - channels]! : 0
        const up = y > 0 ? raw[above + x]! : 0
        const corner = x >= channels && y > 0 ? raw[above + x - channels]! : 0
        raw[row + x] = filtered[from + x]! + paeth(left, up, corner)
      }
  }
  if (channels === 4) return { width, height, data: raw }
  const data = new Uint8Array(width * height * 4)
  for (let pixel = 0, from = 0, to = 0; pixel < width * height; pixel++, from += 3, to += 4) {
    data[to] = raw[from]!
    data[to + 1] = raw[from + 1]!
    data[to + 2] = raw[from + 2]!
    data[to + 3] = 255
  }
  return { width, height, data }
}

function chunk(type: string, body: Uint8Array) {
  const head = Buffer.alloc(8)
  head.writeUInt32BE(body.length, 0)
  head.write(type, 4, 'latin1')
  const tail = Buffer.alloc(4)
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0)
  return Buffer.concat([head, body, tail])
}

/** Writes pixels as a PNG of eight-bit colour with alpha, each row unfiltered. */
export function encodePng(image: Image): Buffer {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(image.width, 0)
  header.writeUInt32BE(image.height, 4)
  header.set([8, 6, 0, 0, 0], 8)
  const stride = image.width * 4
  const rows = Buffer.alloc((stride + 1) * image.height)
  for (let y = 0; y < image.height; y++)
    rows.set(image.data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1)
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', new Uint8Array()),
  ])
}
