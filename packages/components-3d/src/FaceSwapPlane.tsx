import * as THREE from "three";
import type { FaceSwapState, Preloaded3DVault } from "./glb-loader.ts";

/**
 * Aplica a textura pixelada NearestFilter correspondente ao índice/estado facial
 * diretamente sobre o plano `face_swap_plane` do modelo low-poly.
 */
export function applyFaceSwapState(
  actorRoot: THREE.Object3D,
  state: FaceSwapState,
  vault: Preloaded3DVault,
): void {
  const faceNode = actorRoot.getObjectByName("face_swap_plane");
  if (!faceNode || !(faceNode as THREE.Mesh).isMesh) return;

  const mesh = faceNode as THREE.Mesh;
  const texture = vault.faceTextures[state];
  mesh.material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
  });
}

