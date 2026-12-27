import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"

/* The models are packed by render/models.mjs, so they need this decoder. */
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

export const loadModel = async (src: string) =>
  (await loader.loadAsync(src)).scene
