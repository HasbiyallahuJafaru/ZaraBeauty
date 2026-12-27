import { MeshStandardMaterial, Vector4 } from "three"

const NOISE = `
  float nHash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(nHash(i), nHash(i + vec3(1, 0, 0)), f.x),
          mix(nHash(i + vec3(0, 1, 0)), nHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(nHash(i + vec3(0, 0, 1)), nHash(i + vec3(1, 0, 1)), f.x),
          mix(nHash(i + vec3(0, 1, 1)), nHash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    return noise3(p) * 0.5 + noise3(p * 2.03 + 7.0) * 0.25 + noise3(p * 4.1 + 3.0) * 0.15 + noise3(p * 8.3) * 0.1;
  }
  // Tilts the normal by a height in metres.
  vec3 bump(vec3 n, vec3 pos, float height) {
    vec3 dx = dFdx(pos);
    vec3 dy = dFdy(pos);
    vec3 r1 = cross(dy, n);
    vec3 r2 = cross(n, dx);
    float det = dot(dx, r1);
    vec3 grad = sign(det) * (dFdx(height) * r1 + dFdy(height) * r2);
    return normalize(abs(det) * n - grad);
  }`

export type Uniforms = Record<string, { value: unknown }>

/*
 * Adds a solid texture to a standard material. `p` is the position in mm, and
 * `mm` converts to it from the mesh's own units.
 */
export const textured = <T extends MeshStandardMaterial>(
  material: T,
  { color = "", normal = "", rough = "", glow = "" }: Record<string, string>,
  uniforms: Uniforms = {},
  mm = 1000
) => {
  const declare = Object.entries(uniforms)
    .map(([name, { value }]) =>
      `uniform ${value instanceof Vector4 ? "vec4" : "float"} ${name};`
    )
    .join("\n")
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, { uMm: { value: mm } })
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMm;\nuniform float uMm;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvMm = position * uMm;"
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec3 vMm;\n${declare}\n${NOISE}`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>\nvec3 p = vMm;\n${color}`
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>\n${rough}`
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>\n${normal}`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>\n${glow}`
      )
  }
  // Materials with different snippets must not share one compiled program.
  material.customProgramCacheKey = () => color + normal + rough + glow
  return material
}
