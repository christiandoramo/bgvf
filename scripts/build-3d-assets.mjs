import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import process from "node:process";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Deterministic UUIDs for reproducible GLB output
let uuidCounter = 1;
THREE.MathUtils.generateUUID = () => {
  const hex = (uuidCounter++).toString(16).padStart(12, "0");
  return `00000000-0000-4000-8000-${hex}`;
};

// Minimal Node FileReader shim required by GLTFExporter
globalThis.FileReader = class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = buf;
      if (this.onloadend) this.onloadend();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buf) => {
      const b64 = Buffer.from(buf).toString("base64");
      this.result = `data:${blob.type || "application/octet-stream"};base64,${b64}`;
      if (this.onloadend) this.onloadend();
    });
  }
};

function ps1Mat(name, hex, roughness = 0.92, metalness = 0.05, emissive = 0x000000) {
  const mat = new THREE.MeshStandardMaterial({
    name,
    color: hex,
    roughness,
    metalness,
    emissive,
    flatShading: true,
  });
  return mat;
}

function box(name, w, h, d, mat, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.name = name;
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.updateMatrix();
  return mesh;
}

function cyl(name, rt, rb, h, segs, mat, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs, 1), mat);
  mesh.name = name;
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.updateMatrix();
  return mesh;
}

// 1. Mascot (Branch Garden hooded low-poly character + FaceSwapPlane quad)
function buildMascotScene() {
  const scene = new THREE.Scene();
  scene.name = "char_mascot_bg_v1";

  const cloakMat = ps1Mat("mat_cloak_moss", 0x3b6e56);
  const shadowMat = ps1Mat("mat_shadow_core", 0x191927);
  const leafMat = ps1Mat("mat_sprout_leaf", 0x5ea880);
  const facePlaneMat = ps1Mat("mat_face_swap_slot", 0xececf4, 1.0, 0.0);
  const bootMat = ps1Mat("mat_boots_dark", 0x24202c);

  const root = new THREE.Group();
  root.name = "mascot_root";

  const torso = cyl("torso_cloak", 0.22, 0.36, 0.72, 6, cloakMat, [0, 0.56, 0]);
  const legL = box("leg_left", 0.12, 0.24, 0.16, bootMat, [-0.11, 0.12, 0]);
  const legR = box("leg_right", 0.12, 0.24, 0.16, bootMat, [0.11, 0.12, 0]);

  const headPivot = new THREE.Group();
  headPivot.name = "head_pivot";
  headPivot.position.set(0, 0.96, 0);

  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.46, 6), cloakMat);
  hood.name = "hood_cone";
  hood.position.set(0, 0.18, -0.02);

  const headCore = box("head_shadow_core", 0.30, 0.28, 0.28, shadowMat, [0, 0.12, 0.02]);

  // Dedicated UV-mapped front quad for FaceSwapPlane (neutral/wide_eyes/fear/uncanny_smile/wide_mouth)
  const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), facePlaneMat);
  facePlane.name = "face_swap_plane";
  facePlane.position.set(0, 0.12, 0.17);

  const sproutStem = box("sprout_stem", 0.03, 0.12, 0.03, leafMat, [0, 0.44, 0]);
  const sproutLeaf = box("sprout_leaf", 0.14, 0.04, 0.07, leafMat, [0.06, 0.49, 0], [0, 0, 0.28]);

  headPivot.add(hood, headCore, facePlane, sproutStem, sproutLeaf);

  const armLPivot = new THREE.Group();
  armLPivot.name = "arm_left_pivot";
  armLPivot.position.set(-0.28, 0.84, 0);
  armLPivot.add(box("arm_left_mesh", 0.11, 0.42, 0.11, cloakMat, [0, -0.18, 0]));

  const armRPivot = new THREE.Group();
  armRPivot.name = "arm_right_pivot";
  armRPivot.position.set(0.28, 0.84, 0);
  armRPivot.add(box("arm_right_mesh", 0.11, 0.42, 0.11, cloakMat, [0, -0.18, 0]));
  const lanternSocket = new THREE.Group();
  lanternSocket.name = "lantern_socket";
  lanternSocket.position.set(0, -0.38, 0.08);
  armRPivot.add(lanternSocket);

  root.add(torso, legL, legR, headPivot, armLPivot, armRPivot);
  scene.add(root);
  return scene;
}

// 2. FirstPersonRig POV Hands
function buildPovHandsScene() {
  const scene = new THREE.Scene();
  scene.name = "char_pov_hands_rig_v1";

  const sleeveMat = ps1Mat("mat_pov_sleeve", 0x2c2c3e);
  const handMat = ps1Mat("mat_pov_hand", 0xc8a48e);

  const rig = new THREE.Group();
  rig.name = "pov_rig_root";

  const leftPivot = new THREE.Group();
  leftPivot.name = "hand_left_pivot";
  leftPivot.position.set(-0.24, -0.26, -0.42);
  leftPivot.add(
    box("forearm_left", 0.09, 0.09, 0.28, sleeveMat, [0, -0.04, 0.14], [0.25, 0.12, 0]),
    box("palm_left", 0.085, 0.045, 0.10, handMat, [0, 0, -0.02]),
    box("thumb_left", 0.03, 0.03, 0.06, handMat, [0.05, 0, -0.02], [0, -0.35, 0]),
  );

  const rightPivot = new THREE.Group();
  rightPivot.name = "hand_right_pivot";
  rightPivot.position.set(0.24, -0.26, -0.42);
  rightPivot.add(
    box("forearm_right", 0.09, 0.09, 0.28, sleeveMat, [0, -0.04, 0.14], [0.25, -0.12, 0]),
    box("palm_right", 0.085, 0.045, 0.10, handMat, [0, 0, -0.02]),
    box("thumb_right", 0.03, 0.03, 0.06, handMat, [-0.05, 0, -0.02], [0, 0.35, 0]),
  );

  const gripSocket = new THREE.Group();
  gripSocket.name = "prop_grip_socket";
  gripSocket.position.set(0, 0.03, -0.05);
  rightPivot.add(gripSocket);

  rig.add(leftPivot, rightPivot);
  scene.add(rig);
  return scene;
}

// 3. Modular PS1 Interior Kit (wall, hallway, door frame, slatted closet, stairs, window)
function buildInteriorKitScene() {
  const scene = new THREE.Scene();
  scene.name = "env_interior_modular_kit_v1";

  const wallMat = ps1Mat("mat_plaster_wall", 0x4a495c);
  const trimMat = ps1Mat("mat_wood_trim", 0x2a1f24);
  const floorMat = ps1Mat("mat_wood_floor", 0x342824);
  const runnerMat = ps1Mat("mat_carpet_runner", 0x5c222c);
  const glassMat = ps1Mat("mat_night_glass", 0x141a29, 0.35, 0.2);

  // Module A: Wall segment (2m x 2.8m)
  const modWall = new THREE.Group();
  modWall.name = "mod_wall_segment";
  modWall.add(
    box("wall_body", 2.0, 2.8, 0.12, wallMat, [0, 1.4, 0]),
    box("wall_baseboard", 2.02, 0.14, 0.15, trimMat, [0, 0.07, 0]),
  );

  // Module B: Hallway section (2.2m wide x 4m deep)
  const modHall = new THREE.Group();
  modHall.name = "mod_hallway_section";
  modHall.position.set(3.5, 0, 0);
  modHall.add(
    box("hall_floor", 2.2, 0.08, 4.0, floorMat, [0, -0.04, 0]),
    box("hall_runner", 0.9, 0.015, 3.9, runnerMat, [0, 0.01, 0]),
    box("hall_ceiling", 2.2, 0.08, 4.0, wallMat, [0, 2.84, 0]),
    box("hall_wall_left", 0.12, 2.8, 4.0, wallMat, [-1.1, 1.4, 0]),
    box("hall_wall_right", 0.12, 2.8, 4.0, wallMat, [1.1, 1.4, 0]),
  );

  // Module C: Door frame
  const modDoorFrame = new THREE.Group();
  modDoorFrame.name = "mod_door_frame";
  modDoorFrame.position.set(7.0, 0, 0);
  modDoorFrame.add(
    box("jamb_left", 0.12, 2.15, 0.18, trimMat, [-0.51, 1.075, 0]),
    box("jamb_right", 0.12, 2.15, 0.18, trimMat, [0.51, 1.075, 0]),
    box("lintel_top", 1.14, 0.12, 0.18, trimMat, [0, 2.21, 0]),
  );

  // Module D: Slatted hallway closet (for peek_slat)
  const modCloset = new THREE.Group();
  modCloset.name = "mod_closet_slatted";
  modCloset.position.set(10.0, 0, 0);
  modCloset.add(
    box("closet_back", 1.2, 2.3, 0.08, trimMat, [0, 1.15, -0.65]),
    box("closet_side_l", 0.08, 2.3, 0.7, trimMat, [-0.56, 1.15, -0.3]),
    box("closet_side_r", 0.08, 2.3, 0.7, trimMat, [0.56, 1.15, -0.3]),
  );
  for (let i = 0; i < 8; i += 1) {
    // Physical horizontal slats leaving peek gaps at eye level
    modCloset.add(
      box(`closet_slat_${i}`, 1.04, 0.09, 0.04, trimMat, [0, 0.95 + i * 0.14, 0.03], [0.22, 0, 0]),
    );
  }

  // Module E: Stairs flight (8 steps)
  const modStairs = new THREE.Group();
  modStairs.name = "mod_stairs_flight";
  modStairs.position.set(13.5, 0, 0);
  for (let s = 0; s < 8; s += 1) {
    modStairs.add(
      box(`stair_step_${s}`, 1.1, 0.18, 0.28, floorMat, [0, 0.09 + s * 0.18, -s * 0.26]),
    );
  }
  modStairs.add(
    box("stair_handrail", 0.06, 0.08, 2.35, trimMat, [-0.55, 1.25, -0.9], [-0.58, 0, 0]),
  );

  // Module F: Closed 2nd-floor window
  const modWindow = new THREE.Group();
  modWindow.name = "mod_window_closed";
  modWindow.position.set(16.5, 0, 0);
  modWindow.add(
    box("win_sill", 1.1, 0.08, 0.22, trimMat, [0, 0.95, 0]),
    box("win_top", 1.1, 0.08, 0.18, trimMat, [0, 2.15, 0]),
    box("win_side_l", 0.08, 1.2, 0.18, trimMat, [-0.51, 1.55, 0]),
    box("win_side_r", 0.08, 1.2, 0.18, trimMat, [0.51, 1.55, 0]),
    box("win_mullion_h", 0.94, 0.05, 0.12, trimMat, [0, 1.55, 0]),
    box("win_glass_pane", 0.94, 1.12, 0.03, glassMat, [0, 1.55, -0.02]),
  );

  scene.add(modWall, modHall, modDoorFrame, modCloset, modStairs, modWindow);
  return scene;
}

// 4. Exterior Yard & Blank 2nd-Floor Wall (proving no exterior door exists)
function buildExteriorScene() {
  const scene = new THREE.Scene();
  scene.name = "env_exterior_yard_night_v1";

  const groundMat = ps1Mat("mat_yard_grass_night", 0x18221e);
  const brickMat = ps1Mat("mat_brick_facade", 0x3b282e);
  const roofMat = ps1Mat("mat_roof_slate", 0x1c1d28);
  const winDarkMat = ps1Mat("mat_ext_window_dark", 0x121826, 0.4, 0.15);
  const fenceMat = ps1Mat("mat_yard_fence", 0x2a2220);

  const root = new THREE.Group();
  root.name = "exterior_yard_root";
  root.add(
    box("ground_yard", 10.0, 0.1, 10.0, groundMat, [0, -0.05, 2.5]),
    box("house_facade_1f", 6.0, 2.8, 0.4, brickMat, [0, 1.4, -2.0]),
    // Solid unbroken 2nd floor wall where the interior anomaly door claims to be
    box("house_facade_2f_blank", 6.0, 2.8, 0.4, brickMat, [0, 4.2, -2.0]),
    box("window_2f_closed", 1.0, 1.2, 0.1, winDarkMat, [-1.8, 4.2, -1.78]),
    box("roof_eave", 6.4, 0.35, 0.8, roofMat, [0, 5.75, -1.9]),
    box("yard_fence_back", 10.0, 1.6, 0.1, fenceMat, [0, 0.8, 7.2]),
  );

  scene.add(root);
  return scene;
}

// 5. Props for BG001
function buildAnomalyDoorProp() {
  const scene = new THREE.Scene();
  scene.name = "prop_door_anomaly_v1";
  const woodMat = ps1Mat("mat_anomaly_door_wood", 0x24191e);
  const recessMat = ps1Mat("mat_anomaly_door_recess", 0x181116);
  const underlightMat = ps1Mat("mat_door_underlight", 0xf0c75e, 0.4, 0.0, 0xf0c75e);

  // Hinge pivot on the left edge (x = -0.44) so rotation.y opens naturally
  const hingePivot = new THREE.Group();
  hingePivot.name = "door_hinge_pivot";
  hingePivot.position.set(-0.44, 0, 0);

  hingePivot.add(
    box("door_slab", 0.88, 2.08, 0.06, woodMat, [0.44, 1.06, 0]),
    box("panel_upper", 0.62, 0.72, 0.075, recessMat, [0.44, 1.56, 0]),
    box("panel_lower", 0.62, 0.72, 0.075, recessMat, [0.44, 0.62, 0]),
    box("knob_mount_point", 0.04, 0.04, 0.04, recessMat, [0.76, 1.0, 0.04]),
  );

  const underlight = box("underlight_strip", 0.86, 0.02, 0.08, underlightMat, [0, 0.01, 0.02]);
  scene.add(hingePivot, underlight);
  return scene;
}

function buildDoorknobProp() {
  const scene = new THREE.Scene();
  scene.name = "prop_doorknob_brass_v1";
  const brassMat = ps1Mat("mat_aged_brass", 0xc89b42, 0.45, 0.65);

  const root = new THREE.Group();
  root.name = "doorknob_root";
  root.add(cyl("rose_plate", 0.045, 0.045, 0.012, 8, brassMat, [0, 0, 0], [Math.PI / 2, 0, 0]));

  const turnPivot = new THREE.Group();
  turnPivot.name = "knob_turn_pivot";
  turnPivot.add(
    cyl("spindle_neck", 0.014, 0.014, 0.045, 6, brassMat, [0, 0, 0.025], [Math.PI / 2, 0, 0]),
    cyl("knob_grip", 0.036, 0.03, 0.038, 8, brassMat, [0, 0, 0.058], [Math.PI / 2, 0, 0]),
    box("keyhole_indicator", 0.008, 0.022, 0.006, ps1Mat("mat_slot", 0x101018), [0, -0.004, 0.078]),
  );
  root.add(turnPivot);
  scene.add(root);
  return scene;
}

function buildPhoneProp() {
  const scene = new THREE.Scene();
  scene.name = "prop_phone_diegetic_v1";
  const bodyMat = ps1Mat("mat_phone_casing", 0x1f202e, 0.6, 0.3);
  const screenMat = ps1Mat("mat_phone_screen", 0x2c2c3e, 0.25, 0.0, 0x191927);

  const root = new THREE.Group();
  root.name = "phone_root";
  root.add(box("phone_body", 0.076, 0.154, 0.01, bodyMat, [0, 0, 0]));

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.132), screenMat);
  screen.name = "screen_plane";
  screen.position.set(0, 0.003, 0.0056);
  root.add(screen);

  scene.add(root);
  return scene;
}

function buildFlashlightProp() {
  const scene = new THREE.Scene();
  scene.name = "prop_flashlight_v1";
  const bodyMat = ps1Mat("mat_flashlight_metal", 0x2c2e3b, 0.55, 0.45);
  const lensMat = ps1Mat("mat_flashlight_lens", 0xf0c75e, 0.2, 0.0, 0xf0c75e);

  const root = new THREE.Group();
  root.name = "flashlight_root";
  root.add(
    cyl("grip_barrel", 0.022, 0.022, 0.16, 8, bodyMat, [0, 0, 0], [Math.PI / 2, 0, 0]),
    cyl("head_bezel", 0.036, 0.024, 0.055, 8, bodyMat, [0, 0, -0.105], [Math.PI / 2, 0, 0]),
    cyl("lens_disc", 0.031, 0.031, 0.006, 8, lensMat, [0, 0, -0.132], [Math.PI / 2, 0, 0]),
  );

  const lensOrigin = new THREE.Group();
  lensOrigin.name = "lens_emitter_origin";
  lensOrigin.position.set(0, 0, -0.14);
  root.add(lensOrigin);

  scene.add(root);
  return scene;
}

function buildClueKeyProp() {
  const scene = new THREE.Scene();
  scene.name = "prop_clue_key_v1";
  const keyMat = ps1Mat("mat_cold_iron_key", 0x9a9ab2, 0.4, 0.75);

  const root = new THREE.Group();
  root.name = "clue_key_root";
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0045, 6, 8), keyMat);
  bow.name = "key_bow_ring";
  bow.position.set(-0.035, 0, 0);

  root.add(
    bow,
    cyl("key_shaft", 0.0038, 0.0038, 0.062, 6, keyMat, [0.01, 0, 0], [0, 0, Math.PI / 2]),
    box("key_bit_1", 0.008, 0.014, 0.004, keyMat, [0.028, -0.009, 0]),
    box("key_bit_2", 0.006, 0.01, 0.004, keyMat, [0.038, -0.007, 0]),
  );
  scene.add(root);
  return scene;
}

function buildClueBoardProp() {
  const scene = new THREE.Scene();
  scene.name = "prop_clue_floorplan_board_v1";
  const boardMat = ps1Mat("mat_clipboard_wood", 0x4b362c);
  const paperMat = ps1Mat("mat_blueprint_paper", 0xececf4);
  const pinMat = ps1Mat("mat_anomaly_pin", 0xd94854);

  const root = new THREE.Group();
  root.name = "clue_board_root";
  root.add(
    box("board_backing", 0.24, 0.32, 0.012, boardMat, [0, 0, 0]),
    box("paper_sheet", 0.21, 0.27, 0.004, paperMat, [0, -0.01, 0.008]),
    box("anomaly_marker_pin", 0.018, 0.018, 0.016, pinMat, [0.03, 0.05, 0.016]),
  );
  scene.add(root);
  return scene;
}

const targets = [
  ["asset-vault/characters/char_mascot_bg_v1.glb", buildMascotScene],
  ["asset-vault/characters/char_pov_hands_rig_v1.glb", buildPovHandsScene],
  ["asset-vault/environments/env_interior_modular_kit_v1.glb", buildInteriorKitScene],
  ["asset-vault/environments/env_exterior_yard_night_v1.glb", buildExteriorScene],
  ["asset-vault/props/prop_door_anomaly_v1.glb", buildAnomalyDoorProp],
  ["asset-vault/props/prop_doorknob_brass_v1.glb", buildDoorknobProp],
  ["asset-vault/props/prop_phone_diegetic_v1.glb", buildPhoneProp],
  ["asset-vault/props/prop_flashlight_v1.glb", buildFlashlightProp],
  ["asset-vault/props/prop_clue_key_v1.glb", buildClueKeyProp],
  ["asset-vault/props/prop_clue_floorplan_board_v1.glb", buildClueBoardProp],
];

const exporter = new GLTFExporter();
const loader = new GLTFLoader();

for (const [relPath, builder] of targets) {
  const scene = builder();
  const glbArrayBuffer = await exporter.parseAsync(scene, { binary: true });
  const parsedBack = await loader.parseAsync(glbArrayBuffer, "");
  if (parsedBack.scene.children.length === 0) {
    throw new Error(`GLB vazio ao validar roundtrip: ${relPath}`);
  }
  const absPath = resolve(process.cwd(), relPath);
  mkdirSync(dirname(absPath), { recursive: true });
  writeFileSync(absPath, Buffer.from(glbArrayBuffer));
  console.log(`[OK] ${relPath} (${glbArrayBuffer.byteLength} bytes)`);
}

