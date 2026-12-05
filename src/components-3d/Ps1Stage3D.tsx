import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { type FC, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import {
  headTrack,
  idleBreath,
  uncannyStretch,
  walkBob,
} from "../animations/index.ts";
import { TACTICAL_PALETTE } from "../components-2d/theme.ts";
import {
  type CameraTransform,
  computeCameraTransform,
  computeLightingState,
  type SpotLightSpec,
} from "../presets/index.ts";
import type { Ps13DPayloadSchema } from "../schemas/beat-manifest.ts";
import type { z } from "zod";
import { applyFaceSwapState } from "./FaceSwapPlane.tsx";
import { FirstPersonRig } from "./FirstPersonRig.tsx";
import { instantiateDeterministicGlb, type Preloaded3DVault } from "./glb-loader.ts";

type Ps1Payload = z.infer<typeof Ps13DPayloadSchema>;

function applyCameraTransform(
  camera: THREE.PerspectiveCamera,
  transform: CameraTransform,
): void {
  camera.position.set(...transform.position);
  camera.up.set(Math.sin(transform.rollRad), Math.cos(transform.rollRad), 0);
  camera.lookAt(...transform.lookAt);
  camera.fov = transform.fov;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
}

const DeterministicCameraRig: FC<{ transform: CameraTransform }> = ({ transform }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;

  // Apply synchronously during R3F render pass so initial remotion_onCreated advance()
  // already uses the exact beat camera on mid-timeline 2D->3D mounts:
  applyCameraTransform(camera, transform);

  useLayoutEffect(() => {
    applyCameraTransform(camera, transform);
  }, [camera, transform]);

  return null;
};

const DeterministicSpotLight: FC<{ spec: SpotLightSpec }> = ({ spec }) => {
  const lightGroup = useMemo(() => {
    const group = new THREE.Group();
    const targetObj = new THREE.Object3D();
    targetObj.position.set(...spec.target);
    group.add(targetObj);

    const spot = new THREE.SpotLight(
      spec.color,
      spec.intensity,
      spec.distance,
      spec.angleRad,
      spec.penumbra,
      1.2,
    );
    spot.position.set(...spec.position);
    spot.target = targetObj;
    group.add(spot);
    group.updateMatrixWorld(true);
    return group;
  }, [spec]);

  return <primitive object={lightGroup} />;
};

const ProceduralSceneGraph: FC<{
  payload: Ps1Payload;
  cameraTransform: CameraTransform;
  localFrame: number;
  beatDuration: number;
  fps: number;
  vault: Preloaded3DVault;
}> = ({ payload, cameraTransform, localFrame, beatDuration, fps, vault }) => {
  const sceneRoot = useMemo(() => {
    const group = new THREE.Group();
    const progress =
      beatDuration <= 1 ? 1 : Math.max(0, Math.min(1, localFrame / (beatDuration - 1)));

    if (payload.sceneVariant === "exterior_yard") {
      const ext = instantiateDeterministicGlb(
        vault,
        "env_exterior_yard_night_v1",
        localFrame,
        fps,
      );
      group.add(ext);
    } else {
      const kit = instantiateDeterministicGlb(
        vault,
        "env_interior_modular_kit_v1",
        localFrame,
        fps,
      );

      // Assemble hallway + end wall + door frame around origin
      const hall = kit.getObjectByName("mod_hallway_section")?.clone(true);
      if (hall) {
        hall.position.set(0, 0, 0);
        hall.traverse((n) => {
          if (n.name === "hall_floor" && (n as THREE.Mesh).isMesh) {
            ((n as THREE.Mesh).material as THREE.MeshStandardMaterial).map =
              vault.surfaceTextures.floorRunner;
          }
          if (
            (n.name === "hall_wall_left" || n.name === "hall_wall_right") &&
            (n as THREE.Mesh).isMesh
          ) {
            ((n as THREE.Mesh).material as THREE.MeshStandardMaterial).map =
              vault.surfaceTextures.wallPlaster;
          }
        });
        group.add(hall);
      }

      if (payload.sceneVariant === "interior_room") {
        // Generic PS1 interior room without anomaly door (reusable for BG003 / puzzles / general interiors)
        const solidBackWall = kit.getObjectByName("mod_wall_segment")?.clone(true);
        if (solidBackWall) {
          solidBackWall.scale.set(1.12, 1, 1);
          solidBackWall.position.set(0, 0, -1.96);
          solidBackWall.traverse((n) => {
            if (n.name === "wall_body" && (n as THREE.Mesh).isMesh) {
              ((n as THREE.Mesh).material as THREE.MeshStandardMaterial).map =
                vault.surfaceTextures.wallPlaster;
            }
          });
          group.add(solidBackWall);
        }

        const closedWin = kit.getObjectByName("mod_window_closed")?.clone(true);
        if (closedWin) {
          closedWin.position.set(0, 0.05, -1.88);
          group.add(closedWin);
        }
      } else {
        const backWallL = kit.getObjectByName("mod_wall_segment")?.clone(true);
        const backWallR = kit.getObjectByName("mod_wall_segment")?.clone(true);
        if (backWallL && backWallR) {
          backWallL.scale.set(0.35, 1, 1);
          backWallL.position.set(-0.78, 0, -1.96);
          backWallR.scale.set(0.35, 1, 1);
          backWallR.position.set(0.78, 0, -1.96);
          group.add(backWallL, backWallR);
        }

        const doorFrame = kit.getObjectByName("mod_door_frame")?.clone(true);
        if (doorFrame) {
          doorFrame.position.set(0, 0, -1.94);
          group.add(doorFrame);
        }

        // Anomaly Door + Brass Doorknob
        const door = instantiateDeterministicGlb(
          vault,
          "prop_door_anomaly_v1",
          localFrame,
          fps,
        );
        door.position.set(0, 0, -1.92);
        const doorSlab = door.getObjectByName("door_slab") as THREE.Mesh | undefined;
        if (doorSlab?.isMesh) {
          (doorSlab.material as THREE.MeshStandardMaterial).map =
            vault.surfaceTextures.doorWood;
        }

        const openAmount =
          payload.doorOpenRange[0] +
          (payload.doorOpenRange[1] - payload.doorOpenRange[0]) * progress;
        const hinge = door.getObjectByName("door_hinge_pivot");
        if (hinge) {
          hinge.rotation.y = openAmount * 0.85;
        }

        const knob = instantiateDeterministicGlb(
          vault,
          "prop_doorknob_brass_v1",
          localFrame,
          fps,
        );
        knob.position.set(0.76, 1.0, 0.035);
        const knobTurnDeg =
          payload.knobTurnDegRange[0] +
          (payload.knobTurnDegRange[1] - payload.knobTurnDegRange[0]) * progress;
        const knobPivot = knob.getObjectByName("knob_turn_pivot");
        if (knobPivot) {
          knobPivot.rotation.z = (knobTurnDeg * Math.PI) / 180;
        }
        hinge?.add(knob);
        group.add(door);
      }

      if (payload.showClueKeyOnFloor) {
        const key = instantiateDeterministicGlb(vault, "prop_clue_key_v1", localFrame, fps);
        key.position.set(0.18, 0.03, -1.35);
        key.rotation.set(Math.PI / 2, 0.4, 0);
        key.scale.setScalar(2.2);
        group.add(key);
      }

      // If closet_hideout (peek_slat), mount slatted closet right in front of the camera
      if (payload.sceneVariant === "closet_hideout") {
        const closet = kit.getObjectByName("mod_closet_slatted")?.clone(true);
        if (closet) {
          closet.position.set(0, 0, 0.08);
          closet.rotation.y = Math.PI; // slats at z ~ 0.05 facing outward toward -Z hallway
          // Flatten slat tilt slightly so clear horizontal peek bands frame the view
          closet.traverse((child) => {
            if (child.name.startsWith("closet_slat_")) {
              child.rotation.x = 0.04;
              child.scale.y = 0.62;
            }
          });
          group.add(closet);
        }
      }
    }

    // Declarative 3D Props from asset-vault (reusable across Story and Puzzle episodes)
    for (const propSpec of payload.props) {
      const propObj = instantiateDeterministicGlb(
        vault,
        propSpec.assetId,
        localFrame,
        fps,
      );
      propObj.name = `prop_${propSpec.propId}`;
      propObj.position.set(...propSpec.position);
      propObj.rotation.set(
        (propSpec.rotationDeg[0] * Math.PI) / 180,
        (propSpec.rotationDeg[1] * Math.PI) / 180,
        (propSpec.rotationDeg[2] * Math.PI) / 180,
      );
      propObj.scale.setScalar(propSpec.scale);
      group.add(propObj);
    }

    // Declarative Actors (Mascot / Entity with FaceSwapPlane + Procedural Actions)
    for (const actorSpec of payload.actors) {
      const actor = instantiateDeterministicGlb(
        vault,
        actorSpec.modelAssetId,
        localFrame,
        fps,
      );

      let posX = actorSpec.position[0];
      let posY = actorSpec.position[1];
      let posZ = actorSpec.position[2];
      let scaleY = 1;
      let scaleXZ = 1;

      if (actorSpec.idleBreath) {
        const b = idleBreath(localFrame, fps);
        scaleY *= b.scaleY;
        scaleXZ *= b.scaleXZ;
        posY += b.offsetY;
      }

      if (actorSpec.walkBob) {
        const w = walkBob(
          localFrame,
          beatDuration,
          fps,
          actorSpec.walkBob.visualFps,
        );
        posZ += actorSpec.walkBob.deltaZ * w.progress01;
        posY += w.bobY;
        posX += w.swayX;

        const armL = actor.getObjectByName("arm_left_pivot");
        const armR = actor.getObjectByName("arm_right_pivot");
        if (armL) armL.rotation.x = w.armSwingRad;
        if (armR) armR.rotation.x = -w.armSwingRad;
      }

      if (actorSpec.uncannyStretch) {
        const stretch = uncannyStretch(
          localFrame,
          actorSpec.uncannyStretch.startOffsetFrame,
          actorSpec.uncannyStretch.endOffsetFrame,
          actorSpec.uncannyStretch.maxScaleY,
        );
        scaleY *= stretch.scaleY;
        scaleXZ *= stretch.scaleXZ;
      }

      actor.position.set(posX, posY, posZ);
      actor.rotation.y = (actorSpec.rotationYDeg * Math.PI) / 180;
      actor.scale.set(scaleXZ, scaleY, scaleXZ);

      applyFaceSwapState(actor, actorSpec.faceState, vault);

      if (actorSpec.headTrackTarget) {
        const targetCoord: readonly [number, number, number] =
          actorSpec.headTrackTarget === "camera"
            ? cameraTransform.position
            : actorSpec.headTrackTarget === "door"
              ? [0, 1.15, -1.92]
              : actorSpec.headTrackTarget;
        const headPivot = actor.getObjectByName("head_pivot");
        if (headPivot) {
          const angles = headTrack([posX, posY + 1.0, posZ], targetCoord);
          headPivot.rotation.set(angles.pitchRad, angles.yawRad - actor.rotation.y, 0);
        }
      }

      group.add(actor);
    }

    group.updateMatrixWorld(true);
    return group;
  }, [payload, cameraTransform, localFrame, beatDuration, fps, vault]);

  return <primitive object={sceneRoot} />;
};

export interface Ps1Stage3DProps {
  beatId: string;
  payload: Ps1Payload;
  localFrame: number;
  beatDuration: number;
  fps: number;
  vault: Preloaded3DVault;
  monoFontFamily: string;
}

export const Ps1Stage3D: FC<Ps1Stage3DProps> = ({
  beatId,
  payload,
  localFrame,
  beatDuration,
  fps,
  vault,
  monoFontFamily,
}) => {
  const cameraTransform = useMemo(
    () =>
      computeCameraTransform(
        payload.cameraPreset,
        localFrame,
        beatDuration,
        fps,
        beatId,
      ),
    [payload.cameraPreset, localFrame, beatDuration, fps, beatId],
  );

  const lighting = useMemo(
    () =>
      computeLightingState(
        payload.lightingPreset,
        localFrame,
        fps,
        cameraTransform.position,
      ),
    [payload.lightingPreset, localFrame, fps, cameraTransform.position],
  );

  // CCTV feed renders natively at 320x240 (4:3) upscaled 2.5x -> 800x600 monitor;
  // Standard PS1 3D stage renders 1:1 (956x842) with antialias:false + NearestFilter + flatShading
  const renderWidth = lighting.isCctvFeed ? 320 : 956;
  const renderHeight = lighting.isCctvFeed ? 240 : 842;

  const canvasElement = (
    <ThreeCanvas
      width={renderWidth}
      height={renderHeight}
      dpr={1}
      gl={{ antialias: false }}
      camera={{ fov: cameraTransform.fov, near: 0.08, far: 25 }}
      style={{
        width: renderWidth,
        height: renderHeight,
        imageRendering: "pixelated",
      }}
    >
      <color attach="background" args={[lighting.backgroundHex]} />
      <fog attach="fog" args={[lighting.fogHex, lighting.fogNear, lighting.fogFar]} />
      <ambientLight color={lighting.ambientHex} intensity={lighting.ambientIntensity} />

      {lighting.pointLights.map((pl, idx) => (
        <pointLight
          key={idx}
          position={pl.position}
          color={pl.color}
          intensity={pl.intensity}
          distance={pl.distance}
        />
      ))}

      {lighting.spotLight ? <DeterministicSpotLight spec={lighting.spotLight} /> : null}

      <DeterministicCameraRig transform={cameraTransform} />

      <ProceduralSceneGraph
        payload={payload}
        cameraTransform={cameraTransform}
        localFrame={localFrame}
        beatDuration={beatDuration}
        fps={fps}
        vault={vault}
      />

      <FirstPersonRig
        pose={payload.povHands}
        cameraTransform={cameraTransform}
        localFrame={localFrame}
        beatDuration={beatDuration}
        fps={fps}
        vault={vault}
      />
    </ThreeCanvas>
  );

  if (lighting.isCctvFeed) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: TACTICAL_PALETTE.voidNight,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 800,
            height: 600,
            border: `3px solid ${TACTICAL_PALETTE.gardenMoss}`,
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: 320,
              height: 240,
              transform: "scale(2.5)",
              transformOrigin: "top left",
              imageRendering: "pixelated",
            }}
          >
            {canvasElement}
          </div>
          {/* Deterministic Scanlines + 4:3 CCTV Overlay */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 3px, rgba(0,16,12,0.42) 4px, rgba(0,16,12,0.42) 6px)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 18,
              top: 14,
              fontFamily: monoFontFamily,
              fontSize: 20,
              color: "#b8f2dc",
              letterSpacing: 2,
              backgroundColor: "rgba(8, 16, 14, 0.78)",
              padding: "4px 10px",
              borderRadius: 4,
            }}
          >
            CAM-02 • 320x240 • 4:3
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
      {canvasElement}
    </div>
  );
};
