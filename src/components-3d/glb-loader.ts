import { useEffect, useRef, useState } from "react";
import { cancelRender, continueRender, delayRender } from "remotion";
import * as THREE from "three";
import { type GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { setDeterministicMixerTime } from "../animations/index.ts";
import type { FACE_SWAP_STATES } from "../schemas/beat-manifest.ts";

// Local GLB Models from asset-vault/ (zero CDN)
import charMascotGlbUrl from "../../asset-vault/characters/char_mascot_bg_v1.glb";
import charPovHandsGlbUrl from "../../asset-vault/characters/char_pov_hands_rig_v1.glb";
import envExteriorGlbUrl from "../../asset-vault/environments/env_exterior_yard_night_v1.glb";
import envInteriorKitGlbUrl from "../../asset-vault/environments/env_interior_modular_kit_v1.glb";
import propClueBoardGlbUrl from "../../asset-vault/props/prop_clue_floorplan_board_v1.glb";
import propClueKeyGlbUrl from "../../asset-vault/props/prop_clue_key_v1.glb";
import propDoorAnomalyGlbUrl from "../../asset-vault/props/prop_door_anomaly_v1.glb";
import propDoorknobGlbUrl from "../../asset-vault/props/prop_doorknob_brass_v1.glb";
import propFlashlightGlbUrl from "../../asset-vault/props/prop_flashlight_v1.glb";
import propPhoneGlbUrl from "../../asset-vault/props/prop_phone_diegetic_v1.glb";

// Local PS1 Low-Poly & FaceSwapPlane Textures from asset-vault/materials-textures/
import face00NeutralUrl from "../../asset-vault/materials-textures/face_00_neutral.png";
import face01WideEyesUrl from "../../asset-vault/materials-textures/face_01_wide_eyes.png";
import face02FearUrl from "../../asset-vault/materials-textures/face_02_fear.png";
import face03UncannySmileUrl from "../../asset-vault/materials-textures/face_03_uncanny_smile.png";
import face04WideMouthUrl from "../../asset-vault/materials-textures/face_04_wide_mouth.png";
import texClosetSlatsUrl from "../../asset-vault/materials-textures/tex_closet_slats_ps1.png";
import texDoorWoodUrl from "../../asset-vault/materials-textures/tex_door_anomaly_wood_ps1.png";
import texExteriorBrickUrl from "../../asset-vault/materials-textures/tex_exterior_brick_ps1.png";
import texFloorRunnerUrl from "../../asset-vault/materials-textures/tex_floor_carpet_runner_ps1.png";
import texWallPlasterUrl from "../../asset-vault/materials-textures/tex_wall_plaster_ps1.png";

export type FaceSwapState = (typeof FACE_SWAP_STATES)[number];

const LOCAL_GLB_URLS: Readonly<Record<string, string>> = {
  char_mascot_bg_v1: charMascotGlbUrl,
  char_pov_hands_rig_v1: charPovHandsGlbUrl,
  env_interior_modular_kit_v1: envInteriorKitGlbUrl,
  env_exterior_yard_night_v1: envExteriorGlbUrl,
  prop_door_anomaly_v1: propDoorAnomalyGlbUrl,
  prop_doorknob_brass_v1: propDoorknobGlbUrl,
  prop_phone_diegetic_v1: propPhoneGlbUrl,
  prop_flashlight_v1: propFlashlightGlbUrl,
  prop_clue_key_v1: propClueKeyGlbUrl,
  prop_clue_floorplan_board_v1: propClueBoardGlbUrl,
};

const FACE_TEXTURE_URLS: Readonly<Record<FaceSwapState, string>> = {
  neutral: face00NeutralUrl,
  wide_eyes: face01WideEyesUrl,
  fear: face02FearUrl,
  uncanny_smile: face03UncannySmileUrl,
  wide_mouth: face04WideMouthUrl,
};

const SURFACE_TEXTURE_URLS = {
  wallPlaster: texWallPlasterUrl,
  doorWood: texDoorWoodUrl,
  floorRunner: texFloorRunnerUrl,
  closetSlats: texClosetSlatsUrl,
  exteriorBrick: texExteriorBrickUrl,
} as const;

export interface Preloaded3DVault {
  gltfs: ReadonlyMap<string, GLTF>;
  faceTextures: Readonly<Record<FaceSwapState, THREE.Texture>>;
  surfaceTextures: Readonly<Record<keyof typeof SURFACE_TEXTURE_URLS, THREE.Texture>>;
}

function configurePs1Texture(tex: THREE.Texture, repeatX = 1, repeatY = 1): THREE.Texture {
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

export function enforcePs1LowPolyMaterials(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if ((m as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
          const std = m as THREE.MeshStandardMaterial;
          std.flatShading = true;
          if (std.map) configurePs1Texture(std.map);
          std.needsUpdate = true;
        }
      }
    }
  });
}

let cachedVaultSync: Preloaded3DVault | null = null;
let cachedVaultPromise: Promise<Preloaded3DVault> | null = null;

function loadVaultOnce(): Promise<Preloaded3DVault> {
  if (!cachedVaultPromise) {
    cachedVaultPromise = (async () => {
      const gltfLoader = new GLTFLoader();
      const texLoader = new THREE.TextureLoader();

      const gltfEntries = await Promise.all(
        Object.entries(LOCAL_GLB_URLS).map(async ([id, url]) => {
          const gltf = await gltfLoader.loadAsync(url);
          enforcePs1LowPolyMaterials(gltf.scene);
          return [id, gltf] as const;
        }),
      );

      const faceEntries = await Promise.all(
        (Object.entries(FACE_TEXTURE_URLS) as Array<[FaceSwapState, string]>).map(
          async ([state, url]) => {
            const tex = await texLoader.loadAsync(url);
            return [state, configurePs1Texture(tex)] as const;
          },
        ),
      );

      const surfaceEntries = await Promise.all(
        (
          Object.entries(SURFACE_TEXTURE_URLS) as Array<
            [keyof typeof SURFACE_TEXTURE_URLS, string]
          >
        ).map(async ([key, url]) => {
          const tex = await texLoader.loadAsync(url);
          const rep = key === "wallPlaster" || key === "floorRunner" ? 2 : 1;
          return [key, configurePs1Texture(tex, rep, rep)] as const;
        }),
      );

      const loaded: Preloaded3DVault = {
        gltfs: new Map(gltfEntries),
        faceTextures: Object.fromEntries(faceEntries) as Record<FaceSwapState, THREE.Texture>,
        surfaceTextures: Object.fromEntries(surfaceEntries) as Record<
          keyof typeof SURFACE_TEXTURE_URLS,
          THREE.Texture
        >,
      };
      cachedVaultSync = loaded;
      return loaded;
    })();
  }
  return cachedVaultPromise;
}

/**
 * Clona uma cena GLB pré-carregada com materiais independentes e, caso possua
 * clips de animação embutidos, posiciona o AnimationMixer em tempo absoluto por frame.
 */
export function instantiateDeterministicGlb(
  vault: Preloaded3DVault,
  assetId: string,
  localFrame: number,
  fps: number,
): THREE.Group {
  const gltf = vault.gltfs.get(assetId);
  if (!gltf) {
    throw new Error(`Modelo GLB não encontrado no vault pré-carregado: ${assetId}`);
  }

  const clone = gltf.scene.clone(true);
  clone.traverse((node) => {
    if ((node as THREE.Mesh).isMesh) {
      const mesh = node as THREE.Mesh;
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((m) => m.clone())
        : mesh.material.clone();
    }
  });

  if (gltf.animations && gltf.animations.length > 0) {
    const mixer = new THREE.AnimationMixer(clone);
    for (const clip of gltf.animations) {
      mixer.clipAction(clip).play();
    }
    setDeterministicMixerTime(mixer, localFrame, fps);
    clone.updateMatrixWorld(true);
  }

  return clone;
}

export function usePreloaded3DVault(enabled = true): Preloaded3DVault | null {
  const [vault, setVault] = useState<Preloaded3DVault | null>(() =>
    enabled ? cachedVaultSync : null,
  );
  const [handle, setHandle] = useState<number | null>(() =>
    enabled && !cachedVaultSync ? delayRender("bgvf-preload-local-3d-glb-vault") : null,
  );
  const continuedRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    if (cachedVaultSync) {
      if (!vault) setVault(cachedVaultSync);
      return;
    }

    let active = true;
    const activeHandle = handle ?? delayRender("bgvf-preload-local-3d-glb-vault");
    if (handle === null) {
      continuedRef.current = false;
      setHandle(activeHandle);
    }

    loadVaultOnce()
      .then((loaded) => {
        if (active) {
          setVault(loaded);
        }
      })
      .catch((err) => {
        if (active) {
          cancelRender(err);
        }
      });

    return () => {
      active = false;
    };
  }, [enabled, handle, vault]);

  // Libera o delayRender somente APÓS o React commitar `vault !== null` na árvore,
  // evitando race condition em que o Remotion captura o frame antes do <ThreeCanvas> montar.
  useEffect(() => {
    if (handle === null || continuedRef.current) return;
    if (!enabled || vault !== null) {
      let cancelled = false;
      const rafId = requestAnimationFrame(() => {
        if (!cancelled && !continuedRef.current) {
          continuedRef.current = true;
          continueRender(handle);
        }
      });
      return () => {
        cancelled = true;
        cancelAnimationFrame(rafId);
      };
    }
    return undefined;
  }, [enabled, handle, vault]);

  return enabled ? (vault ?? cachedVaultSync) : null;
}

