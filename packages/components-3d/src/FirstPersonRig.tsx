import { type FC, useMemo } from "react";
import * as THREE from "three";
import { idleBreath, walkBob } from "../../animations/src/index.ts";
import type { CameraTransform } from "../../scene-presets/src/index.ts";
import type { POV_HAND_POSES } from "../../schemas/src/beat-manifest.ts";
import { instantiateDeterministicGlb, type Preloaded3DVault } from "./glb-loader.ts";

export type PovHandPose = (typeof POV_HAND_POSES)[number];

export interface FirstPersonRigProps {
  pose: PovHandPose;
  cameraTransform: CameraTransform;
  localFrame: number;
  beatDuration: number;
  fps: number;
  vault: Preloaded3DVault;
}

export const FirstPersonRig: FC<FirstPersonRigProps> = ({
  pose,
  cameraTransform,
  localFrame,
  beatDuration,
  fps,
  vault,
}) => {
  const rigObject = useMemo(() => {
    if (pose === "empty") return null;

    const hands = instantiateDeterministicGlb(
      vault,
      "char_pov_hands_rig_v1",
      localFrame,
      fps,
    );
    const leftHand = hands.getObjectByName("hand_left_pivot");
    const rightHand = hands.getObjectByName("hand_right_pivot");
    const gripSocket = hands.getObjectByName("prop_grip_socket");

    const breath = idleBreath(localFrame, fps, 0.015);
    const step = walkBob(localFrame, beatDuration, fps, 12, 1.8);

    if (pose === "hold_flashlight") {
      if (leftHand) leftHand.visible = false;
      if (rightHand) {
        rightHand.position.set(0.21 + step.swayX * 0.4, -0.22 + breath.offsetY + step.bobY * 0.35, -0.44);
        rightHand.rotation.set(0.14, -0.08, 0);
      }
      if (gripSocket) {
        const flashlight = instantiateDeterministicGlb(
          vault,
          "prop_flashlight_v1",
          localFrame,
          fps,
        );
        flashlight.scale.setScalar(1.35);
        gripSocket.add(flashlight);
      }
    } else if (pose === "hold_phone") {
      if (rightHand) rightHand.visible = false;
      if (leftHand) {
        leftHand.position.set(-0.18 + step.swayX * 0.3, -0.19 + breath.offsetY, -0.39);
        leftHand.rotation.set(-0.35, 0.26, -0.1);
        const phone = instantiateDeterministicGlb(
          vault,
          "prop_phone_diegetic_v1",
          localFrame,
          fps,
        );
        phone.position.set(0.02, 0.06, -0.04);
        phone.rotation.set(-0.2, 0.15, 0);
        phone.scale.setScalar(1.25);
        leftHand.add(phone);
      }
    } else if (pose === "push_door") {
      const reach = Math.min(1, localFrame / Math.max(12, beatDuration * 0.55));
      const zPush = -0.38 - reach * 0.14;
      if (leftHand) {
        leftHand.position.set(-0.16, -0.14 + breath.offsetY, zPush);
        leftHand.rotation.set(0.55, 0.08, 0);
      }
      if (rightHand) {
        rightHand.position.set(0.16, -0.12 + breath.offsetY, zPush - 0.03);
        rightHand.rotation.set(0.62, -0.08, 0);
      }
    }

    // Align rig to exact camera world basis
    const camMatrix = new THREE.Matrix4();
    const eye = new THREE.Vector3(...cameraTransform.position);
    const target = new THREE.Vector3(...cameraTransform.lookAt);
    const up = new THREE.Vector3(
      Math.sin(cameraTransform.rollRad),
      Math.cos(cameraTransform.rollRad),
      0,
    );
    camMatrix.lookAt(eye, target, up);

    const wrapper = new THREE.Group();
    wrapper.position.copy(eye);
    wrapper.quaternion.setFromRotationMatrix(camMatrix);
    wrapper.add(hands);
    wrapper.updateMatrixWorld(true);
    return wrapper;
  }, [pose, cameraTransform, localFrame, beatDuration, fps, vault]);

  if (!rigObject) return null;
  return <primitive object={rigObject} />;
};

