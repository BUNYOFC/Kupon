import * as THREE from 'three';

const RAD = Math.PI / 180;
const clamp01 = x => Math.min(1, Math.max(0, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };

// Model data uses Unity's left-handed axes; these mirror Z.
const toPosition = (p = [0, 0, 0]) => new THREE.Vector3(p[0], p[1], -p[2]);
const toRotation = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(-x * RAD, -y * RAD, z * RAD, 'YXZ'));

function geometryOf(part) {
  if (part.Shape === 'box') return new THREE.BoxGeometry(1, 1, 1);
  const points = part.Profile.map(([r, y]) => new THREE.Vector2(r, y));
  if (points[0].x > 0) points.unshift(new THREE.Vector2(0, points[0].y));
  if (points.at(-1).x > 0) points.push(new THREE.Vector2(0, points.at(-1).y));
  return new THREE.LatheGeometry(points, part.Sides || 10).rotateY(Math.PI / 2);
}

/** Builds a model; pieces that share a joint and a material become one mesh. A still model is merged completely. */
function buildModel(parts, materials, still) {
  const root = new THREE.Group(), joints = {}, batches = new Map();
  for (const part of parts) {
    const parent = part.Parent ? joints[part.Parent] : root;
    const position = toPosition(part.Pos), rotation = toRotation(...(part.Rot || [0, 0, 0]));
    if (part.Shape === 'pivot') {
      const joint = new THREE.Group();
      joint.position.copy(position);
      joint.quaternion.copy(rotation);
      parent.add(joint);
      joint.userData = { position, rotation };
      joints[part.Name] = joint;
      continue;
    }
    const key = [part.Color, part.Metal || 0, part.Glow || 0].join();
    if (!materials[key]) {
      const color = new THREE.Color(part.Color);
      materials[key] = new THREE.MeshStandardMaterial({
        color, flatShading: true, metalness: (part.Metal || 0) * 0.45, roughness: part.Metal ? 0.4 : 0.8,
        emissive: part.Glow ? color : 0, emissiveIntensity: part.Glow || 1
      });
    }
    const matrix = new THREE.Matrix4().compose(position, rotation, new THREE.Vector3(...(part.Size || [1, 1, 1])));
    if (still) { parent.updateWorldMatrix(true, false); matrix.premultiply(parent.matrixWorld); }
    const target = still ? root : parent, id = target.uuid + key;
    if (!batches.has(id)) batches.set(id, { target, material: materials[key], chunks: [] });
    const source = geometryOf(part), flat = source.toNonIndexed().applyMatrix4(matrix);
    batches.get(id).chunks.push(flat.attributes.position.array);
    source.dispose();
  }
  for (const { target, material, chunks } of batches.values()) {
    const all = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
    let offset = 0;
    for (const c of chunks) { all.set(c, offset); offset += c.length; }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(all, 3));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = !still;
    mesh.receiveShadow = true;
    target.add(mesh);
  }
  return { root, joints };
}

export class HeroStage {
  constructor(canvas, hall) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('rgb(10,14,36)');
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.3, 40);
    this.materials = {};
    this.angles = { yaw: 0, pitch: 6 };
    this.target = { yaw: 0, pitch: 6 };
    this.attackTime = -1;
    this.time = 0;
    this.interval = 1000 / 60;
    this.scene.add(new THREE.HemisphereLight(new THREE.Color(0.36, 0.38, 0.62), new THREE.Color(0.16, 0.12, 0.24), 2.2));
    this.key = this.sun(38, 205, [1, 0.9, 0.76], 1.5);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.bias = -0.002;
    Object.assign(this.key.shadow.camera, { left: -3, bottom: -3, right: 3, top: 3 });
    this.sun(20, 20, [0.5, 0.78, 1], 0.9);
    this.scene.add(buildModel(hall, this.materials, true).root);
    this.frame = this.frame.bind(this);
    requestAnimationFrame(this.frame);
  }

  sun(x, y, color, strength) {
    const light = new THREE.DirectionalLight(new THREE.Color(...color), strength * Math.PI);
    light.position.set(0, 0, -1).applyQuaternion(toRotation(x, y, 0)).multiplyScalar(-10);
    this.scene.add(light);
    return light;
  }

  setQuality(quality, fps) {
    this.maxRatio = { Low: 1, Medium: 1.5, High: 2.5 }[quality];
    this.key.castShadow = quality !== 'Low';
    this.interval = 1000 / fps;
    this.resize();
  }

  resize() {
    const w = innerWidth, h = innerHeight, portrait = h > w;
    if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, this.maxRatio || 1.5));
    this.renderer.setSize(w, h, false);
    // Upright phones have panels below the hero: widen the view and lift the hero on the screen.
    this.camera.fov = portrait ? 52 : 32;
    this.focus = portrait ? 0.35 : 0.95;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  show(hero) {
    if (this.heroId === hero.Id) return;
    if (this.hero) {
      this.scene.remove(this.hero.root);
      this.hero.root.traverse(o => o.geometry?.dispose());
    }
    this.heroId = hero.Id;
    this.style = hero.AttackStyle;
    this.attackTime = -1;
    this.hero = buildModel(hero.Model, this.materials, false);
    this.scene.add(this.hero.root);
  }

  orbit(dx, dy) {
    this.target.yaw += dx * 0.5;
    this.target.pitch = Math.min(28, Math.max(-2, this.target.pitch + dy * 0.5));
  }

  attack() {
    if (this.attackTime >= 0) return false;
    this.attackTime = 0;
    return true;
  }

  frame(now) {
    requestAnimationFrame(this.frame);
    if (document.hidden || !this.hero || now - (this.last || 0) < (this.covered ? 200 : this.interval) - 2) return;
    const dt = Math.min(0.1, (now - (this.last || now)) / 1000);
    this.last = now;
    this.animate(dt);
    const k = 1 - Math.exp(-12 * dt);
    this.angles.yaw += (this.target.yaw - this.angles.yaw) * k;
    this.angles.pitch += (this.target.pitch - this.angles.pitch) * k;
    const yaw = this.angles.yaw * RAD, pitch = this.angles.pitch * RAD, d = 5.7;
    this.camera.position.set(-Math.sin(yaw) * Math.cos(pitch) * d, this.focus + Math.sin(pitch) * d, -Math.cos(yaw) * Math.cos(pitch) * d);
    this.camera.lookAt(0, this.focus, 0);
    this.renderer.render(this.scene, this.camera);
  }

  turn(name, x, y, z) { this.hero.joints[name]?.quaternion.multiply(toRotation(x, y, z)); }

  animate(dt) {
    const { joints } = this.hero, t = (this.time += dt), breath = Math.sin(t * 1.9);
    for (const joint of Object.values(joints)) {
      joint.quaternion.copy(joint.userData.rotation);
      joint.position.copy(joint.userData.position);
    }
    joints.hips.position.y += breath * 0.008;
    this.turn('torso', breath * 1.2, Math.sin(t * 0.7) * 2, 0);
    this.turn('head', -breath, Math.sin(t * 0.55) * 6, 0);
    this.turn('armL', 0, 0, -1.5 * breath);
    this.turn('armR', 0, 0, 1.5 * breath);
    this.turn('cape', 3 + Math.sin(t * 1.4) * 3, 0, Math.sin(t * 0.9) * 1.5);
    if (joints.orb) {
      joints.orb.position.y += Math.sin(t * 2.4) * 0.03;
      this.turn('orb', 0, t * 70, 0);
    }
    if (this.attackTime < 0) return;
    this.attackTime += dt;
    const a = this.attackTime / 0.9;
    if (a >= 1) { this.attackTime = -1; return; }
    const wind = smooth(a / 0.35), strike = smooth((a - 0.35) / 0.15), rest = 1 - smooth((a - 0.65) / 0.35);
    if (this.style === 'Swing') {
      this.turn('armR', (-110 * wind + 100 * strike) * rest, 0, 0);
      this.turn('torso', (-6 * wind + 22 * strike) * rest, (22 * wind - 50 * strike) * rest, 0);
      this.turn('cape', 22 * strike * rest, 0, 0);
    } else if (this.style === 'Cast') {
      this.turn('armR', (-50 * wind + 20 * strike) * rest, 0, 0);
      this.turn('armL', -48 * strike * rest, 0, 0);
      this.turn('torso', (-8 * wind + 16 * strike) * rest, 0, 0);
    } else {
      this.turn('armL', -38 * wind * rest, 0, 0);
      this.turn('armR', -80 * wind * rest, 0, 0);
      this.turn('foreR', -75 * wind * (1 - strike) * rest, 0, 0);
      this.turn('torso', -3 * strike * rest, 0, 0);
    }
  }
}
