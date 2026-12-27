// Shrinks a Sculta GLB: 16-bit positions, 8-bit normals (KHR_mesh_quantization).
// Usage: node models/quantize.mjs public/models/zarah-jar.glb
import { readFileSync, writeFileSync } from "node:fs"

const file = process.argv[2]
const input = readFileSync(file)
const jsonLength = input.readUInt32LE(12)
const gltf = JSON.parse(input.subarray(20, 20 + jsonLength))
if (gltf.extensionsUsed?.includes("KHR_mesh_quantization")) {
  console.log("Already quantized")
  process.exit(0)
}
const bin = input.subarray(28 + jsonLength)
const chunks = []
const bufferViews = []
const accessors = []
let offset = 0

const push = (typed, accessor, target, byteStride) => {
  const bytes = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength)
  const padded = Buffer.concat([bytes, Buffer.alloc((4 - (bytes.length % 4)) % 4)])
  bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, target, ...(byteStride && { byteStride }) })
  chunks.push(padded)
  offset += padded.length
  accessors.push({ ...accessor, bufferView: bufferViews.length - 1 })
  return accessors.length - 1
}
const read = (index) => {
  const a = gltf.accessors[index]
  const view = gltf.bufferViews[a.bufferView]
  const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0)
  const size = a.type === "VEC3" ? 3 : 1
  if (view.byteStride && view.byteStride !== 12) throw new Error("Interleaved data")
  const get = { 5126: ["readFloatLE", 4], 5125: ["readUInt32LE", 4], 5123: ["readUInt16LE", 2] }[a.componentType]
  return Array.from({ length: a.count * size }, (_, i) => bin[get[0]](start + i * get[1]))
}

for (const node of gltf.nodes) {
  const [primitive] = gltf.meshes[node.mesh].primitives
  const position = read(primitive.attributes.POSITION)
  const normal = read(primitive.attributes.NORMAL)
  const index = read(primitive.indices)
  const count = position.length / 3
  // Positions stay in whole 1/250 mm steps, up to 131 mm from the centre, so shaders can still read millimetres.
  const step = 0.000004
  const p = new Int16Array(count * 4)
  const n = new Int8Array(count * 4)
  for (let i = 0; i < count; i++)
    for (let k = 0; k < 3; k++) {
      p[i * 4 + k] = Math.round(position[i * 3 + k] / step)
      n[i * 4 + k] = Math.round(normal[i * 3 + k] * 127)
    }
  const axis = (f) => [0, 1, 2].map(f)
  const bound = (pick) => axis((k) => { let v = p[k]; for (let i = 1; i < count; i++) v = pick(v, p[i * 4 + k]); return v })
  primitive.attributes = {
    POSITION: push(p, { componentType: 5122, count, type: "VEC3", min: bound(Math.min), max: bound(Math.max) }, 34962, 8),
    NORMAL: push(n, { componentType: 5120, normalized: true, count, type: "VEC3" }, 34962, 4),
  }
  primitive.indices = push(count < 65536 ? new Uint16Array(index) : new Uint32Array(index), { componentType: count < 65536 ? 5123 : 5125, count: index.length, type: "SCALAR" }, 34963)
  node.scale = [step, step, step]
  delete node.extras
}
Object.assign(gltf, { accessors, bufferViews, buffers: [{ byteLength: offset }] })
gltf.extensionsUsed = [...(gltf.extensionsUsed ?? []), "KHR_mesh_quantization"]
gltf.extensionsRequired = [...(gltf.extensionsRequired ?? []), "KHR_mesh_quantization"]

let json = Buffer.from(JSON.stringify(gltf))
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)])
const header = Buffer.alloc(20)
header.write("glTF")
header.writeUInt32LE(2, 4)
header.writeUInt32LE(28 + json.length + offset, 8)
header.writeUInt32LE(json.length, 12)
header.write("JSON", 16)
const binHeader = Buffer.alloc(8)
binHeader.writeUInt32LE(offset, 0)
binHeader.write("BIN\0", 4)
writeFileSync(file, Buffer.concat([header, json, binHeader, ...chunks]))
console.log(`${input.length} -> ${28 + json.length + offset} bytes`)
