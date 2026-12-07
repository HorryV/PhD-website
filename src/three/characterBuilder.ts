import * as THREE from 'three';

export interface BuiltProceduralCharacter {
  solidGroup: THREE.Group;
  wireframeGroup: THREE.Group;
  pointCloud: THREE.Points;
  disposables: Array<{ dispose: () => void }>;
}

/**
 * Generates a fine procedural woven cloth bump texture:
 * - For the Sikh turban: crisp fine Voile/Rubia cotton diagonal twill + micro-creases
 * - For the tailored suit: subtle matte worsted wool cross-weave
 */
function createFabricBumpTexture(
  stripeDensity: number,
  contrast: number,
  diagonal: boolean,
): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  if (diagonal) {
    // Crisp fine cotton weave + subtle micro-tension lines
    ctx.lineWidth = 1.25;
    for (let i = -size; i < size * 2; i += stripeDensity) {
      ctx.strokeStyle = `rgba(255,255,255,${contrast})`;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();

      ctx.strokeStyle = `rgba(0,0,0,${contrast * 0.78})`;
      ctx.beginPath();
      ctx.moveTo(i + 1.8, 0);
      ctx.lineTo(i + size + 1.8, size);
      ctx.stroke();
    }
    // Cross fine thread grain
    ctx.lineWidth = 0.7;
    for (let i = -size; i < size * 2; i += stripeDensity * 1.5) {
      ctx.strokeStyle = `rgba(255,255,255,${contrast * 0.25})`;
      ctx.beginPath();
      ctx.moveTo(i, size);
      ctx.lineTo(i + size, 0);
      ctx.stroke();
    }
  } else {
    // Matte tailored worsted wool cross-weave
    for (let y = 0; y < size; y += stripeDensity) {
      ctx.fillStyle = `rgba(255,255,255,${contrast * 0.45})`;
      ctx.fillRect(0, y, size, 1);
    }
    for (let x = 0; x < size; x += stripeDensity) {
      ctx.fillStyle = `rgba(0,0,0,${contrast * 0.4})`;
      ctx.fillRect(x, 0, 1, size);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(diagonal ? 4 : 3, diagonal ? 4 : 3);
  return tex;
}

/**
 * Fine organic hair-strand bump texture for the groomed beard, mustache & eyebrows.
 */
function createBeardBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#787878';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 640; i++) {
    const x = (i * 43) % size;
    const y = (i * 83) % size;
    const len = 10 + (i % 16);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.24)' : 'rgba(0,0,0,0.32)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + ((i % 3) - 1) * 2.4, y + len * 0.5, x + ((i % 5) - 2) * 0.8, y + len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  return tex;
}

/**
 * Smoothstep interpolation helper for organic anatomical sculpting.
 */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Creates a tapered, curved limb tube along a 3D CatmullRom path with optional elliptical
 * cross-section, front trouser press-crease, or elbow fabric folds.
 */
function createTaperedTube(
  points: THREE.Vector3[],
  radiusStart: number,
  radiusEnd: number,
  tubularSegs = 30,
  radialSegs = 22,
  options?: {
    ellipticalZ?: number;
    frontCrease?: number;
    elbowFolds?: { uCenter: number; amplitude: number; innerDirX: number };
    ankleBreak?: boolean;
  },
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const ellipticalZ = options?.ellipticalZ ?? 1.0;
  const frontCrease = options?.frontCrease ?? 0;
  const elbowFolds = options?.elbowFolds;
  const ankleBreak = options?.ankleBreak ?? false;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    curve.getPointAt(u, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    let r = THREE.MathUtils.lerp(radiusStart, radiusEnd, u);

    // Subtle ankle trouser break drape right above the dress shoes
    if (ankleBreak && u < 0.16) {
      const breakWave = Math.sin((u / 0.16) * Math.PI * 2.5) * 0.0045 * (1 - u / 0.16);
      r += breakWave;
    }

    for (let j = 0; j <= radialSegs; j++) {
      const theta = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(theta);
      const cos = -Math.cos(theta);

      v.copy(P)
        .addScaledVector(N, cos * r)
        .addScaledVector(B, sin * r * ellipticalZ);

      // Crisp tailored front & back trouser press crease along +Z / -Z
      if (frontCrease > 0) {
        const dx = v.x - P.x;
        const dz = v.z - P.z;
        const angleFromFront = Math.abs(Math.atan2(dx, Math.abs(dz) + 1e-4));
        const creaseMask =
          Math.exp(-Math.pow(angleFromFront / 0.28, 2)) *
          smoothstep(0.05, 0.2, u) *
          smoothstep(0.96, 0.72, u);
        v.z += Math.sign(dz || 1) * creaseMask * frontCrease;
      }

      // Natural tailored wool creases inside the bent elbow
      if (elbowFolds) {
        const distU = Math.abs(u - elbowFolds.uCenter);
        if (distU < 0.2) {
          const dx = v.x - P.x;
          const innerSide = smoothstep(-0.02, 0.05, dx * elbowFolds.innerDirX);
          const env = Math.exp(-Math.pow(distU / 0.1, 2));
          const ripple = Math.sin((u - elbowFolds.uCenter) * Math.PI * 28) * elbowFolds.amplitude * env * innerSide;
          v.x += (dx / (r + 1e-4)) * ripple;
          v.z += ((v.z - P.z) / (r + 1e-4)) * ripple;
        }
      }

      positions.push(v.x, v.y, v.z);
      uvs.push(j / radialSegs, u);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a continuous Pixar-style stylized head with refined facial anatomy:
 * - Natural oval cranium, defined temples, tapered jaw & warm chin
 * - Clean recessed eye sockets with soft lower eyelid bags & gentle brow ridge
 * - Warm sculpted Pixar nose with bridge, rounded tip, nostrils & philtrum
 * - Soft smile lines (nasolabial folds), recessed smiling mouth cavity & warm lower lip
 * - Baked vertex-color subsurface warmth (rosy cheeks, warm nose tip, eyelid shading)
 */
function createSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 84, 64);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const baseSkin = new THREE.Color(0xeba985);
  const blushSkin = new THREE.Color(0xde8363);
  const shadowSkin = new THREE.Color(0xc57d5c);
  const lipColor = new THREE.Color(0xb85f54);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    let x = ux * 0.168;
    let y = uy * 0.205;
    let z = uz * 0.172;

    // Gentle jaw taper below cheek level
    if (uy < 0) {
      const jawT = smoothstep(0.0, -0.85, uy);
      x *= 1 - jawT * 0.18;
      z *= 1 - jawT * 0.08;
    }

    // Slight forehead & cranial fullness
    if (uy > 0.2) {
      const craniumT = smoothstep(0.2, 0.85, uy);
      x *= 1 + craniumT * 0.03;
      z *= 1 + craniumT * 0.04;
    }

    const frontMask = smoothstep(0.2, 0.72, uz);
    let blushWeight = 0;
    let shadowWeight = 0;
    let lipWeight = 0;

    if (frontMask > 0.001) {
      // Recessed eye sockets
      const eyeDistL = Math.hypot((ux + 0.34) / 0.21, (uy - 0.14) / 0.15);
      const eyeDistR = Math.hypot((ux - 0.34) / 0.21, (uy - 0.14) / 0.15);
      const eyeSocket =
        Math.exp(-eyeDistL * eyeDistL * 2.3) + Math.exp(-eyeDistR * eyeDistR * 2.3);
      z -= eyeSocket * 0.0175 * frontMask;
      shadowWeight += eyeSocket * 0.36 * frontMask;

      // Subtle warm lower-eyelid smile fullness (friendly Pixar crinkle under eyes)
      const lowerLidL = Math.exp(
        -(Math.pow((ux + 0.34) / 0.18, 2) + Math.pow((uy - 0.025) / 0.055, 2)) * 1.9,
      );
      const lowerLidR = Math.exp(
        -(Math.pow((ux - 0.34) / 0.18, 2) + Math.pow((uy - 0.025) / 0.055, 2)) * 1.9,
      );
      z += (lowerLidL + lowerLidR) * 0.0055 * frontMask;

      // Subtle brow ridge right above sockets
      const browRidge =
        Math.exp(-Math.pow((uy - 0.31) / 0.095, 2)) *
        smoothstep(0.65, 0.12, Math.abs(ux)) *
        frontMask;
      z += browRidge * 0.011;

      // Full warm Pixar cheekbones
      const cheekL = Math.hypot((ux + 0.44) / 0.26, (uy + 0.07) / 0.21);
      const cheekR = Math.hypot((ux - 0.44) / 0.26, (uy + 0.07) / 0.21);
      const cheekFull = Math.exp(-cheekL * cheekL * 1.6) + Math.exp(-cheekR * cheekR * 1.6);
      z += cheekFull * 0.017 * frontMask;
      x += Math.sign(ux) * cheekFull * 0.008 * frontMask;
      blushWeight += cheekFull * 0.48 * frontMask;

      // Subtle smiling nasolabial smile crease framing cheeks beside nose
      const smileCreaseL = Math.exp(
        -Math.pow((ux + 0.24 + (uy + 0.12) * 0.35) / 0.05, 2),
      ) * smoothstep(-0.34, -0.2, uy) * smoothstep(-0.02, -0.14, uy);
      const smileCreaseR = Math.exp(
        -Math.pow((ux - 0.24 - (uy + 0.12) * 0.35) / 0.05, 2),
      ) * smoothstep(-0.34, -0.2, uy) * smoothstep(-0.02, -0.14, uy);
      z -= (smileCreaseL + smileCreaseR) * 0.004 * frontMask;
      shadowWeight += (smileCreaseL + smileCreaseR) * 0.22 * frontMask;

      // Sculpted nose bridge & rounded warm Pixar nose tip
      const noseBridge =
        Math.exp(-Math.pow(ux / 0.105, 2)) *
        smoothstep(-0.22, 0.0, uy) *
        smoothstep(0.28, 0.05, uy) *
        frontMask;
      z += noseBridge * 0.027;

      const noseTip = Math.exp(
        -(Math.pow(ux / 0.145, 2) + Math.pow((uy + 0.1) / 0.105, 2)) * 1.45,
      );
      z += noseTip * 0.045 * frontMask;
      y -= noseTip * 0.004 * frontMask;
      blushWeight += noseTip * 0.4 * frontMask;

      // Sculpted nose wings (alae) + soft nostril shading underneath
      const wingL = Math.exp(
        -(Math.pow((ux + 0.13) / 0.08, 2) + Math.pow((uy + 0.12) / 0.07, 2)) * 1.85,
      );
      const wingR = Math.exp(
        -(Math.pow((ux - 0.13) / 0.08, 2) + Math.pow((uy + 0.12) / 0.07, 2)) * 1.85,
      );
      z += (wingL + wingR) * 0.019 * frontMask;

      const nostrilL = Math.exp(
        -(Math.pow((ux + 0.095) / 0.04, 2) + Math.pow((uy + 0.175) / 0.03, 2)) * 2.4,
      );
      const nostrilR = Math.exp(
        -(Math.pow((ux - 0.095) / 0.04, 2) + Math.pow((uy + 0.175) / 0.03, 2)) * 2.4,
      );
      z -= (nostrilL + nostrilR) * 0.007 * frontMask;
      shadowWeight += (nostrilL + nostrilR) * 0.55 * frontMask;

      // Recessed smiling mouth cavity so bright white teeth sit cleanly inside
      const mouthSmileY = -0.345 + ux * ux * 0.42;
      const mouthMask =
        Math.exp(-Math.pow((uy - mouthSmileY) / 0.075, 2)) *
        Math.exp(-Math.pow(ux / 0.28, 2)) *
        frontMask;
      z -= mouthMask * 0.023;
      shadowWeight += mouthMask * 0.45;

      // Warm lower lip pillow directly beneath smile
      const lowerLipY = -0.43 + ux * ux * 0.34;
      const lowerLipMask =
        Math.exp(-Math.pow((uy - lowerLipY) / 0.05, 2)) *
        Math.exp(-Math.pow(ux / 0.23, 2)) *
        frontMask;
      z += lowerLipMask * 0.013;
      lipWeight = Math.min(1, lowerLipMask * 0.94);
    }

    if (uy < -0.55) {
      shadowWeight += smoothstep(-0.55, -0.95, uy) * 0.35;
    }

    pos.setXYZ(i, x, y, z);

    tmpColor.copy(baseSkin);
    tmpColor.lerp(blushSkin, Math.min(0.65, blushWeight));
    tmpColor.lerp(shadowSkin, Math.min(0.6, shadowWeight));
    tmpColor.lerp(lipColor, lipWeight);
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a neatly groomed, close-cropped barbershop full beard hugging the jawline,
 * cheeks, chin, and under-chin cleanly:
 * - Razor-crisp curved cheekline from sideburns down to mustache corners
 * - Sleek, trimmed jaw & chin silhouette (zero puffiness or sag)
 * - Clean carved mouth opening & under-lip skin framing
 * - Smooth downward-combed dark espresso hair sheen
 */
function createSculptedBeardGeometry(): THREE.BufferGeometry {
  const segU = 92;
  const segV = 48;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const beardDeep = new THREE.Color(0x1e130e);
  const beardMid = new THREE.Color(0x2e1e16);
  const beardSheen = new THREE.Color(0x3f2a1f);
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const theta = (u - 0.5) * Math.PI * 1.24;
      const absTheta = Math.abs(theta);

      // Razor-clean barbershop cheekline sweeping smoothly from sideburns down below mouth
      const sideburnRise = smoothstep(0.46, 1.44, absTheta);
      const centerDip = Math.exp(-Math.pow(theta / 0.34, 2));

      const topY = -0.048 + sideburnRise * 0.088 - centerDip * 0.052;
      const bottomY = -0.214; // Tightly trimmed under-chin line

      let y = THREE.MathUtils.lerp(topY, bottomY, Math.pow(v, 0.94));

      const normY = y / 0.205;
      const baseSphereR = Math.sqrt(Math.max(0.02, 1 - Math.min(0.96, normY * normY * 0.81)));

      // Crisp clean barbershop border edge & close-cropped jaw taper
      const edgeTaper = smoothstep(0.0, 0.075, v) * smoothstep(1.0, 0.88, v);
      const chinFullness =
        smoothstep(-0.09, -0.175, y) * Math.exp(-Math.pow(theta / 0.62, 2)) * 0.011;
      const sideFullness =
        smoothstep(0.28, 0.95, absTheta) * smoothstep(1.48, 0.95, absTheta) * 0.0065;

      // Ultra-fine sleek combed hair flow (no lumpy bumps)
      const combedMicro =
        (Math.sin(theta * 36 + v * 2.5) * 0.0007 + Math.cos(theta * 58 - v * 3.5) * 0.0004) *
        edgeTaper;

      const rx =
        (0.163 * baseSphereR + 0.0085 * edgeTaper + sideFullness) *
        (1 - Math.max(0, -normY - 0.52) * 0.15);
      const rz = 0.165 * baseSphereR + 0.009 * edgeTaper + chinFullness;

      const poleBlend = smoothstep(0.84, 1.0, v);
      const x = Math.sin(theta) * rx * (1 - poleBlend * 0.92) + Math.sin(theta) * combedMicro;
      let z =
        Math.cos(theta) * rz * (1 - poleBlend * 0.86) +
        0.02 * poleBlend +
        Math.cos(theta) * combedMicro;

      // Crisp carved under-lip skin framing flanking the soul patch
      const underLipDist = Math.hypot(theta / 0.24, (v - 0.06) / 0.11);
      if (underLipDist < 1.2) {
        z -= Math.exp(-underLipDist * underLipDist * 2.2) * 0.011;
      }

      // Neat sculpted chin taper (rounded, crisp, well-groomed)
      if (v > 0.45 && v < 0.86) {
        const chinCurve =
          Math.sin(((v - 0.45) / 0.41) * Math.PI) * Math.exp(-Math.pow(theta / 0.5, 2));
        z += chinCurve * 0.007;
        y -= chinCurve * 0.002;
      }

      positions.push(x, y, z);
      uvs.push(u * 2.8, v * 2.8);

      const highlight =
        smoothstep(0.08, 0.52, v) * smoothstep(0.95, 0.52, v) * Math.cos(theta * 0.65);
      tmpColor.copy(beardDeep).lerp(beardMid, Math.max(0, highlight * 0.88));
      if (combedMicro > 0.0002) {
        tmpColor.lerp(beardSheen, smoothstep(0.0002, 0.0008, combedMicro) * 0.38);
      }
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = (iv + 1) * stride + iu;
      const c = (iv + 1) * stride + (iu + 1);
      const d = iv * stride + (iu + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Shared analytical Patiala-Shahi turban dome surface mapping (theta, v, radialOffset) -> 3D point.
 * - theta = 0 is front forehead (+Z), -PI/2 is viewer's left (-X), +PI/2 is viewer's right (+X)
 * - v = 0 is bottom forehead V-arch / temple / nape rim, v = 1 is top rounded crown peak
 */
function samplePatialaTurbanSurface(
  theta: number,
  v: number,
  radialOffset: number,
  target: THREE.Vector3,
): THREE.Vector3 {
  const vc = THREE.MathUtils.clamp(v, 0, 1);
  // Normalize theta to [-PI, PI]
  const tNorm = Math.atan2(Math.sin(theta), Math.cos(theta));
  const absTheta = Math.abs(tNorm);

  // Crisp forehead inverted-V arch exposing dark charcoal under-turban ("fifty")
  const frontVArch = Math.exp(-Math.pow(absTheta / 0.62, 1.65));
  const templeDip = Math.exp(-Math.pow((absTheta - 1.26) / 0.56, 2));
  const backNapeDip = smoothstep(1.8, Math.PI, absTheta);

  const rimY = 0.022 + frontVArch * 0.128 - templeDip * 0.056 - backNapeDip * 0.068;
  // Tall, gracefully arched Patiala-Shahi rounded egg-dome crown matching reference portrait
  const crownPeakY = 0.372;

  const domeAngle = vc * (Math.PI * 0.5);
  const yBase = THREE.MathUtils.lerp(rimY, crownPeakY, Math.pow(Math.sin(domeAngle), 0.92));

  // Snug rounded temple fullness tapering smoothly to a sculpted arched crown
  const radialCos = Math.cos(domeAngle);
  const midBulge = Math.sin(vc * Math.PI) * 0.044;
  const sideFullness =
    Math.pow(Math.sin(absTheta), 1.2) * Math.sin(Math.pow(vc, 0.85) * Math.PI) * 0.032;
  const frontVPinch = frontVArch * Math.pow(1 - vc, 1.45) * 0.018;

  const rx = (0.205 + midBulge + sideFullness) * Math.pow(radialCos, 0.72) + radialOffset;
  const rz = (0.204 + midBulge * 0.86 - frontVPinch) * Math.pow(radialCos, 0.75) + radialOffset;

  const nx = Math.sin(tNorm);
  const nz = Math.cos(tNorm);
  const yLift = radialOffset * Math.sin(domeAngle) * 0.85;

  return target.set(nx * Math.max(0.002, rx), yBase + yLift, nz * Math.max(0.002, rz) - 0.012);
}

/**
 * Creates the snug inner Patiala-Shahi turban core dome (darker royal-indigo cloth base)
 * so overlapping outer 3D cloth ribbons have authentic deep fold shadow beneath every seam.
 */
function createTurbanCoreGeometry(): THREE.BufferGeometry {
  const segU = 96;
  const segV = 56;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const coreShadow = new THREE.Color(0x1b2d70);
  const coreMid = new THREE.Color(0x2a44a2);
  const coreTop = new THREE.Color(0x3a5ac4);
  const tmpColor = new THREE.Color();
  const pt = new THREE.Vector3();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const tuckT = smoothstep(0.0, 0.08, v);
    const effectiveV = Math.max(0, (v - 0.04) / 0.96);

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const theta = (u - 0.5) * Math.PI * 2;
      const radialOff = -0.004 - (1 - tuckT) * 0.042;
      samplePatialaTurbanSurface(theta, effectiveV, radialOff, pt);

      positions.push(pt.x, pt.y, pt.z);
      uvs.push(u * 3, v * 2);

      tmpColor.copy(coreShadow).lerp(coreMid, smoothstep(0.05, 0.55, effectiveV));
      tmpColor.lerp(coreTop, smoothstep(0.6, 1.0, effectiveV) * 0.75);
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = (iv + 1) * stride + iu;
      const c = (iv + 1) * stride + (iu + 1);
      const d = iv * stride + (iu + 1);
      indices.push(a, d, b, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a real physical 3D pillowed cloth wrap ribbon ("larh") curving smoothly over the
 * Patiala-Shahi turban dome along a (theta, v) path, with soft rolled fabric edges,
 * tapered hidden ends, rich matte royal-cobalt shading, and guaranteed outward normals.
 */
function createTurbanRibbonBandGeometry(params: {
  thetaPoints: number[];
  vPoints: number[];
  halfWidthV: number;
  baseOffset: number;
  thickness: number;
  tuckStart?: boolean;
  tuckEnd?: boolean;
  shadeBoost?: number;
  segsS?: number;
  segsW?: number;
}): THREE.BufferGeometry {
  const {
    thetaPoints,
    vPoints,
    halfWidthV,
    baseOffset,
    thickness,
    tuckStart = true,
    tuckEnd = true,
    shadeBoost = 0,
    segsS = 54,
    segsW = 14,
  } = params;

  // Interpolate smooth (theta, v) centerline via CatmullRomCurve3 (z = 0)
  const ctrl = thetaPoints.map((th, idx) => new THREE.Vector3(th, vPoints[idx], 0));
  const pathCurve = new THREE.CatmullRomCurve3(ctrl);

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  // Matte periwinkle-royal cobalt matching harry_3d_png_968c4bb7.png
  const colCrease = new THREE.Color(0x1f337c);
  const colMid = new THREE.Color(0x3958be);
  const colHigh = new THREE.Color(0x5575db);
  const colSheen = new THREE.Color(0x6d8cec);
  const tmpColor = new THREE.Color();
  const pt = new THREE.Vector3();
  const cPt = new THREE.Vector3();

  for (let is = 0; is <= segsS; is++) {
    const s = is / segsS;
    pathCurve.getPointAt(s, cPt);
    const thCenter = cPt.x;
    const vCenter = cPt.y;

    // Smoothly taper & tuck hidden start/end tips beneath overlapping layers
    const startTuck = tuckStart ? smoothstep(0.0, 0.16, s) : 1.0;
    const endTuck = tuckEnd ? smoothstep(1.0, 0.84, s) : 1.0;
    const endEnv = Math.min(startTuck, endTuck);
    const tuckDip = (1 - endEnv) * 0.017;

    // Slight natural cloth narrowing near the crown apex
    const widthScale = (0.72 + 0.28 * endEnv) * (1 - smoothstep(0.7, 1.0, vCenter) * 0.28);

    for (let iw = 0; iw <= segsW; iw++) {
      const wNorm = iw / segsW; // 0 = lower edge of cloth fold, 1 = upper edge of cloth fold
      const w = wNorm * 2 - 1; // -1..+1

      // Pillowed cloth cross-section: crisp rolled lower lip + plump curved band face + smooth upper tuck
      const pillow = Math.pow(Math.max(0, Math.cos(w * Math.PI * 0.5)), 0.62);
      const stepBias = smoothstep(-1.0, -0.3, w) * 0.22; // Crisp stepped overhang at lower fold edge
      const localThick = thickness * (pillow + stepBias * pillow) * (0.45 + 0.55 * endEnv);

      // Subtle micro-ripple along wrapped cloth tension
      const tensionRipple = Math.sin(s * Math.PI * 6 + w * 2.1) * 0.0011 * pillow;

      const vSample = THREE.MathUtils.clamp(vCenter + w * halfWidthV * widthScale, 0.0, 0.995);
      // Slight diagonal tilt of ribbon cross-section
      const thSample = thCenter - w * halfWidthV * 0.18;

      const radialOff = baseOffset + localThick - tuckDip + tensionRipple;
      samplePatialaTurbanSurface(thSample, vSample, radialOff, pt);

      positions.push(pt.x, pt.y, pt.z);
      uvs.push(s * 3.5, wNorm);

      // Rich cloth-fold vertex shading: crisp deep indigo shadow right along bottom edge (w = -1),
      // smooth royal-cobalt cloth face, soft periwinkle satin highlight near upper-center ridge!
      const ridgeShade = smoothstep(-0.98, 0.18, w) * smoothstep(1.0, 0.45, w);
      tmpColor.copy(colCrease).lerp(colMid, smoothstep(-0.95, -0.25, w));
      tmpColor.lerp(colHigh, ridgeShade * (0.82 + shadeBoost));
      if (ridgeShade > 0.72) {
        tmpColor.lerp(colSheen, smoothstep(0.72, 1.0, ridgeShade) * 0.4);
      }
      // Subtle shading when tucked under adjacent overlapping fold
      tmpColor.multiplyScalar(0.84 + 0.16 * endEnv);

      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  // Verify outward winding at ribbon midpoint so normals ALWAYS point outward from head center
  const stride = segsW + 1;
  const midS = Math.floor(segsS / 2);
  const midW = Math.floor(segsW / 2);
  const iA = midS * stride + midW;
  const iB = (midS + 1) * stride + midW;
  const iD = midS * stride + (midW + 1);

  const pA = new THREE.Vector3(positions[iA * 3], positions[iA * 3 + 1], positions[iA * 3 + 2]);
  const pB = new THREE.Vector3(positions[iB * 3], positions[iB * 3 + 1], positions[iB * 3 + 2]);
  const pD = new THREE.Vector3(positions[iD * 3], positions[iD * 3 + 1], positions[iD * 3 + 2]);
  const e1 = pB.clone().sub(pA);
  const e2 = pD.clone().sub(pA);
  const faceNormal = e1.cross(e2);
  const outwardDir = pA.clone().sub(new THREE.Vector3(0, 0.12, -0.01));
  const flipWinding = faceNormal.dot(outwardDir) < 0;

  for (let is = 0; is < segsS; is++) {
    for (let iw = 0; iw < segsW; iw++) {
      const a = is * stride + iw;
      const b = (is + 1) * stride + iw;
      const c = (is + 1) * stride + (iw + 1);
      const d = is * stride + (iw + 1);
      if (flipWinding) {
        indices.push(a, d, b, b, d, c);
      } else {
        indices.push(a, b, d, b, c, d);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Assembles the complete, authentic Patiala-Shahi layered 3D Sikh turban ("Dastar")
 * matching Harkirat Singh's reference portrait:
 * - Snug royal-indigo core dome
 * - 6 crisp stacked diagonal pleated bands on viewer's RIGHT tucking UNDER the front seam
 * - 5 bold sweeping diagonal overlapping bands on viewer's LEFT crossing OVER the right stack
 *   to form the iconic inverted-V forehead arch and rounded Patiala-Shahi crown
 * - Rear wrapped horizontal nape/crown finishing bands for seamless 360° authenticity
 */
function buildPatialaTurbanGroup(
  matTurban: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  makeMesh: (geo: THREE.BufferGeometry, mat: THREE.Material) => THREE.Mesh,
): THREE.Group {
  const turbanGroup = new THREE.Group();
  turbanGroup.name = 'PatialaShahiTurban';

  // 1. Snug inner dome core
  turbanGroup.add(makeMesh(trackGeo(createTurbanCoreGeometry()), matTurban));

  // 2. Viewer's RIGHT stack: 6 crisp parallel diagonal pleats sweeping UP-LEFT and tucking UNDER left crossing!
  const rightBands = [
    {
      thetaPoints: [2.75, 1.95, 1.25, 0.62, 0.14, -0.08],
      vPoints: [0.06, 0.08, 0.08, 0.09, 0.13, 0.17],
      halfWidthV: 0.072,
      baseOffset: 0.002,
      thickness: 0.014,
    },
    {
      thetaPoints: [2.7, 1.9, 1.22, 0.62, 0.18, -0.02],
      vPoints: [0.18, 0.2, 0.2, 0.22, 0.26, 0.3],
      halfWidthV: 0.072,
      baseOffset: 0.004,
      thickness: 0.0145,
    },
    {
      thetaPoints: [2.62, 1.85, 1.18, 0.62, 0.22, 0.05],
      vPoints: [0.3, 0.32, 0.33, 0.36, 0.4, 0.44],
      halfWidthV: 0.074,
      baseOffset: 0.006,
      thickness: 0.015,
    },
    {
      thetaPoints: [2.52, 1.78, 1.14, 0.62, 0.28, 0.12],
      vPoints: [0.42, 0.45, 0.47, 0.5, 0.54, 0.58],
      halfWidthV: 0.075,
      baseOffset: 0.0075,
      thickness: 0.015,
    },
    {
      thetaPoints: [2.4, 1.7, 1.1, 0.64, 0.34, 0.18],
      vPoints: [0.55, 0.59, 0.61, 0.65, 0.69, 0.72],
      halfWidthV: 0.076,
      baseOffset: 0.0085,
      thickness: 0.0145,
    },
    {
      thetaPoints: [2.25, 1.58, 1.05, 0.66, 0.4, 0.24],
      vPoints: [0.68, 0.72, 0.75, 0.78, 0.81, 0.84],
      halfWidthV: 0.078,
      baseOffset: 0.009,
      thickness: 0.0135,
    },
  ];

  for (let i = 0; i < rightBands.length; i++) {
    const b = rightBands[i];
    const geo = trackGeo(
      createTurbanRibbonBandGeometry({
        ...b,
        tuckStart: true,
        tuckEnd: true,
        shadeBoost: i * 0.02,
      }),
    );
    turbanGroup.add(makeMesh(geo, matTurban));
  }

  // 3. Viewer's LEFT sweeping stack: 5 bold, smooth Patiala-Shahi wraps crossing OVER the right stack,
  // each cascading seamlessly beneath the next higher wrap up to the continuous top-crown dome!
  const leftBands = [
    {
      // Lowest iconic front wrap framing the left edge of the forehead V-arch and crossing cleanly over right pleats
      thetaPoints: [-2.75, -1.9, -1.2, -0.56, -0.02, 0.14, 0.24],
      vPoints: [0.06, 0.08, 0.09, 0.1, 0.14, 0.24, 0.33],
      halfWidthV: 0.084,
      baseOffset: 0.01,
      thickness: 0.0155,
    },
    {
      thetaPoints: [-2.68, -1.85, -1.16, -0.54, -0.04, 0.2, 0.34],
      vPoints: [0.2, 0.22, 0.23, 0.26, 0.31, 0.42, 0.51],
      halfWidthV: 0.088,
      baseOffset: 0.012,
      thickness: 0.016,
    },
    {
      thetaPoints: [-2.58, -1.78, -1.1, -0.48, -0.01, 0.28, 0.48],
      vPoints: [0.35, 0.38, 0.4, 0.44, 0.5, 0.6, 0.68],
      halfWidthV: 0.094,
      baseOffset: 0.0135,
      thickness: 0.0165,
    },
    {
      thetaPoints: [-2.45, -1.68, -1.02, -0.42, 0.04, 0.4, 0.72],
      vPoints: [0.51, 0.55, 0.58, 0.63, 0.69, 0.76, 0.82],
      halfWidthV: 0.1,
      baseOffset: 0.015,
      thickness: 0.016,
    },
    {
      // Broad smooth top-crown sweep ("top larh") arching cleanly over the Patiala-Shahi dome peak to back-right!
      thetaPoints: [-2.25, -1.5, -0.82, -0.18, 0.35, 1.15, 2.15],
      vPoints: [0.68, 0.74, 0.8, 0.87, 0.91, 0.86, 0.72],
      halfWidthV: 0.135,
      baseOffset: 0.016,
      thickness: 0.0155,
    },
  ];

  for (let i = 0; i < leftBands.length; i++) {
    const b = leftBands[i];
    const geo = trackGeo(
      createTurbanRibbonBandGeometry({
        ...b,
        tuckStart: true,
        tuckEnd: true,
        shadeBoost: 0.05 + i * 0.025,
      }),
    );
    turbanGroup.add(makeMesh(geo, matTurban));
  }

  // 4. Seamless back 180° horizontal nape & lower-crown tie wraps (so back view looks authentically tied)
  const backBands = [
    {
      thetaPoints: [-2.45, -2.85, Math.PI, 2.85, 2.45],
      vPoints: [0.16, 0.14, 0.13, 0.14, 0.16],
      halfWidthV: 0.11,
      baseOffset: 0.007,
      thickness: 0.012,
    },
    {
      thetaPoints: [-2.35, -2.8, Math.PI, 2.8, 2.35],
      vPoints: [0.38, 0.36, 0.35, 0.36, 0.38],
      halfWidthV: 0.115,
      baseOffset: 0.009,
      thickness: 0.0125,
    },
    {
      thetaPoints: [-2.2, -2.75, Math.PI, 2.75, 2.2],
      vPoints: [0.6, 0.58, 0.57, 0.58, 0.6],
      halfWidthV: 0.12,
      baseOffset: 0.01,
      thickness: 0.012,
    },
  ];

  for (const b of backBands) {
    // Convert wrapped back angles smoothly past +PI (so CatmullRom doesn't jump across -PI/+PI!)
    const continuousTheta = b.thetaPoints.map((t) => (t < 0 ? t + Math.PI * 2 : t));
    const geo = trackGeo(
      createTurbanRibbonBandGeometry({
        ...b,
        thetaPoints: continuousTheta,
        tuckStart: true,
        tuckEnd: true,
        shadeBoost: -0.02,
        segsS: 36,
      }),
    );
    turbanGroup.add(makeMesh(geo, matTurban));
  }

  return turbanGroup;
}

/**
 * Shared front-opening half-angle profile of the unbuttoned tailored blazer:
 * - Sleek, narrow vertical strip at waist exposing the crisp shirt placket & belt buckle
 * - Subtle Italian cutaway flare at bottom hem corners
 * - Crisp classic tailored V-opening up across chest to collar
 */
function getBlazerOpenHalfAngle(v: number): number {
  const vc = THREE.MathUtils.clamp(v, 0, 1);
  const hemCutaway = Math.pow(Math.max(0, 1 - vc / 0.22), 2.0) * 0.14;
  const chestV = Math.pow(Math.max(0, (vc - 0.44) / 0.56), 1.15) * 0.36;
  return 0.19 + hemCutaway + chestV;
}

/**
 * Shared analytical bespoke tailored blazer torso surface (theta, v, radialOffset) -> [x, y, z].
 * Guarantees that the blazer shell, notched lapels, buttons, and pockets conform with millimeter precision!
 */
function sampleBlazerPoint(
  theta: number,
  v: number,
  radialOffset: number,
): [number, number, number] {
  const vc = THREE.MathUtils.clamp(v, 0, 1);
  const tNorm = Math.atan2(Math.sin(theta), Math.cos(theta));
  const absTheta = Math.abs(tNorm);

  // Subtle curved cutaway lift right at the open front hem corners
  const openHalf = getBlazerOpenHalfAngle(vc);
  const distFromFrontEdge = Math.max(0, absTheta - openHalf);
  const hemCurveLift =
    Math.exp(-Math.pow(distFromFrontEdge / 0.28, 2)) * 0.042 * (1 - smoothstep(0.0, 0.22, vc));

  // Subtle center-back tailored vent notch at lower rear hem
  const backVentMask =
    Math.exp(-Math.pow((Math.PI - absTheta) / 0.09, 2)) * (1 - smoothstep(0.0, 0.24, vc));

  const isBack = smoothstep(0.35, 0.85, absTheta / Math.PI);
  const topY = 1.66 + isBack * 0.028;
  const bottomY = 0.945 + hemCurveLift + backVentMask * 0.012;
  const y = THREE.MathUtils.lerp(bottomY, topY, vc);

  // Sharp, structured athletic tailored silhouette (slim waist suppression, strong crisp shoulders!)
  let rx: number;
  let rz: number;
  if (vc < 0.36) {
    // Slim tailored hip-to-waist taper
    const t = vc / 0.36;
    rx = THREE.MathUtils.lerp(0.258, 0.236, smoothstep(0, 1, t));
    rz = THREE.MathUtils.lerp(0.168, 0.16, smoothstep(0, 1, t));
  } else if (vc < 0.84) {
    // Crisp athletic V-taper from waist up to structured broad chest/shoulders
    const t = (vc - 0.36) / 0.48;
    rx = THREE.MathUtils.lerp(0.236, 0.296, smoothstep(0, 1, t));
    rz = THREE.MathUtils.lerp(0.16, 0.184, smoothstep(0, 1, t));
  } else if (vc < 0.91) {
    // Crisp squared-off tailored shoulder crown (keeps full structured width — NO bottle shoulders!)
    const t = (vc - 0.84) / 0.07;
    rx = THREE.MathUtils.lerp(0.296, 0.298, t);
    rz = THREE.MathUtils.lerp(0.184, 0.166, t);
  } else {
    // Clean straight tailored shoulder slope from shoulder crown cleanly up to collar stand
    const t = (vc - 0.91) / 0.09;
    rx = THREE.MathUtils.lerp(0.298, 0.124, Math.pow(t, 1.05));
    rz = THREE.MathUtils.lerp(0.166, 0.118, Math.pow(t, 1.05));
  }

  // Subtle sculpted pectoral chest fullness & lumbar waist contour in back
  const frontFactor = Math.max(0, Math.cos(tNorm));
  const backFactor = Math.max(0, -Math.cos(tNorm));
  rz += frontFactor * Math.sin(vc * Math.PI) * 0.013;
  rz -= backFactor * Math.exp(-Math.pow((vc - 0.36) / 0.22, 2)) * 0.016;

  // Tailored back princess/dart seams for crisp 360° Savile Row fit
  const backDart =
    Math.exp(-Math.pow((absTheta - 2.45) / 0.16, 2)) * Math.sin(vc * Math.PI) * 0.005;
  rz -= backDart + backVentMask * 0.005;

  const finalRx = Math.max(0.04, rx + radialOffset);
  const finalRz = Math.max(0.04, rz + radialOffset);

  const x = Math.sin(tNorm) * finalRx;
  const z = Math.cos(tNorm) * finalRz;
  return [x, y, z];
}

/**
 * Sculpts a razor-sharp 360-degree bespoke unbuttoned blazer shell with structured shoulders,
 * slim athletic waist suppression, real cloth thickness, and crisp cutaway front edges.
 */
function createSculptedBlazerGeometry(): THREE.BufferGeometry {
  const segU = 84;
  const segV = 42;
  const thickness = 0.019;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const stride = segU + 1;
  const layerVertCount = (segV + 1) * stride;

  for (let layer = 0; layer < 2; layer++) {
    const radialOffset = layer === 0 ? 0 : -thickness;
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const openHalf = getBlazerOpenHalfAngle(v);
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const theta = THREE.MathUtils.lerp(openHalf, Math.PI * 2 - openHalf, u);
        const [x, y, z] = sampleBlazerPoint(theta, v, radialOffset);
        positions.push(x, y, z);
        uvs.push(u * 2.5, v * 2.5);
      }
    }
  }

  // Outer surface
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = (iv + 1) * stride + iu;
      const c = (iv + 1) * stride + (iu + 1);
      const d = iv * stride + (iu + 1);
      indices.push(a, d, b, b, d, c);
    }
  }

  // Inner lining surface
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = layerVertCount + iv * stride + iu;
      const b = layerVertCount + (iv + 1) * stride + iu;
      const c = layerVertCount + (iv + 1) * stride + (iu + 1);
      const d = layerVertCount + iv * stride + (iu + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  // Stitch vertical front edges, bottom hem, and collar rim
  for (let iv = 0; iv < segV; iv++) {
    const o0 = iv * stride;
    const o1 = (iv + 1) * stride;
    const i0 = layerVertCount + o0;
    const i1 = layerVertCount + o1;
    indices.push(o0, o1, i0, o1, i1, i0);

    const ro0 = iv * stride + segU;
    const ro1 = (iv + 1) * stride + segU;
    const ri0 = layerVertCount + ro0;
    const ri1 = layerVertCount + ro1;
    indices.push(ro0, ri0, ro1, ro1, ri0, ri1);
  }

  for (let iu = 0; iu < segU; iu++) {
    const o0 = iu;
    const o1 = iu + 1;
    const i0 = layerVertCount + o0;
    const i1 = layerVertCount + o1;
    indices.push(o0, i0, o1, o1, i0, i1);

    const to0 = segV * stride + iu;
    const to1 = segV * stride + iu + 1;
    const ti0 = layerVertCount + to0;
    const ti1 = layerVertCount + to1;
    indices.push(to0, to1, ti0, to1, ti1, ti0);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a razor-sharp, surface-conforming 3D Notched Lapel directly on sampleBlazerPoint!
 * Starts flush along the blazer's front opening from the waist button up to the collar gorge,
 * with crisp beveled cloth thickness and zero gap or chest clipping from any orbit angle.
 */
function createTailoredLapelGeometry(side: -1 | 1): THREE.BufferGeometry {
  const segV = 34;
  const segW = 8;
  const vStart = 0.44; // Waist button roll point
  const vEnd = 0.985;  // Collar gorge join

  // Classic Savile Row notched lapel outer width in theta-radians as a function of t in [0, 1]
  const lapelWidth = (t: number): number => {
    if (t < 0.67) {
      // Smooth clean sweep from waist button up to crisp lapel peak
      const u = t / 0.67;
      return 0.01 + 0.31 * Math.pow(u, 0.88);
    }
    if (t < 0.75) {
      // Crisp Savile Row notch cut inward
      const u = (t - 0.67) / 0.08;
      return THREE.MathUtils.lerp(0.32, 0.19, u);
    }
    if (t < 0.83) {
      // Upper collar step out above notch
      const u = (t - 0.75) / 0.08;
      return THREE.MathUtils.lerp(0.19, 0.275, u);
    }
    // Smooth collar wrap taper into back collar stand
    const u = (t - 0.83) / 0.17;
    return THREE.MathUtils.lerp(0.275, 0.16, smoothstep(0, 1, u));
  };

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Build beveled 3D lapel surface (front face + folded roll inner edge + crisp outer edge)
  for (let iv = 0; iv <= segV; iv++) {
    const t = iv / segV;
    const v = THREE.MathUtils.lerp(vStart, vEnd, t);
    const openHalf = getBlazerOpenHalfAngle(v);
    const widthRad = lapelWidth(t);

    for (let iw = 0; iw <= segW; iw++) {
      const w = iw / segW; // 0 = inner roll crease along front opening, 1 = outer stitched lapel edge
      const theta = side * (openHalf + w * widthRad);

      // Soft pillowed lapel roll thickness (flush at outer edge, slightly lifted along folded roll)
      const edgeBevel = Math.sin(w * Math.PI);
      const rollLift = Math.sin((1 - w) * Math.PI * 0.85) * 0.0065;
      const offset = 0.002 + edgeBevel * 0.0075 + rollLift * (0.35 + 0.65 * Math.sin(t * Math.PI));

      const [x, y, z] = sampleBlazerPoint(theta, v, offset);
      positions.push(x, y, z);
      uvs.push(w, t);
    }
  }

  // Verify outward normals automatically for both side = -1 and side = +1
  const stride = segW + 1;
  const midV = Math.floor(segV / 2);
  const midW = Math.floor(segW / 2);
  const iA = midV * stride + midW;
  const iB = (midV + 1) * stride + midW;
  const iD = midV * stride + (midW + 1);

  const pA = new THREE.Vector3(positions[iA * 3], positions[iA * 3 + 1], positions[iA * 3 + 2]);
  const pB = new THREE.Vector3(positions[iB * 3], positions[iB * 3 + 1], positions[iB * 3 + 2]);
  const pD = new THREE.Vector3(positions[iD * 3], positions[iD * 3 + 1], positions[iD * 3 + 2]);
  const faceN = pB.clone().sub(pA).cross(pD.clone().sub(pA));
  const outDir = new THREE.Vector3(pA.x, 0, pA.z);
  const flip = faceN.dot(outDir) < 0;

  for (let iv = 0; iv < segV; iv++) {
    for (let iw = 0; iw < segW; iw++) {
      const a = iv * stride + iw;
      const b = (iv + 1) * stride + iw;
      const c = (iv + 1) * stride + (iw + 1);
      const d = iv * stride + (iw + 1);
      if (flip) {
        indices.push(a, d, b, b, d, c);
      } else {
        indices.push(a, b, d, b, c, d);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a crisp tailored open-collar dress shirt torso sitting cleanly inside the blazer,
 * with a true recessed V-neck opening at the top center revealing the warm sculpted neck cleanly!
 */
function createTailoredShirtGeometry(): THREE.BufferGeometry {
  const segU = 56;
  const segV = 32;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = tucked into waistband (y = 1.08), 1 = neck collar base (y = 1.67)
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const theta = (u - 0.5) * Math.PI * 2;
      const absTheta = Math.abs(theta);

      // True open-collar V-neck dip right at the front center (theta ≈ 0, v > 0.72)
      const vNeckDip = Math.exp(-Math.pow(absTheta / 0.42, 1.7)) * 0.115;
      const topY = 1.675 - vNeckDip;
      const bottomY = 1.075;
      const y = THREE.MathUtils.lerp(bottomY, topY, v);

      // Sleek tailored dress-shirt fit comfortably inside the blazer shell
      let rx: number;
      let rz: number;
      if (v < 0.4) {
        const t = v / 0.4;
        rx = THREE.MathUtils.lerp(0.214, 0.21, t);
        rz = THREE.MathUtils.lerp(0.144, 0.146, t);
      } else if (v < 0.82) {
        const t = (v - 0.4) / 0.42;
        rx = THREE.MathUtils.lerp(0.21, 0.228, smoothstep(0, 1, t));
        rz = THREE.MathUtils.lerp(0.146, 0.158, smoothstep(0, 1, t));
      } else {
        const t = (v - 0.82) / 0.18;
        rx = THREE.MathUtils.lerp(0.228, 0.098, smoothstep(0, 1, t));
        rz = THREE.MathUtils.lerp(0.158, 0.094, smoothstep(0, 1, t));
      }

      // Subtle natural vertical crisp shirt drape along front chest
      const frontDrape =
        Math.cos(theta * 6) * 0.0018 * Math.max(0, Math.cos(theta)) * Math.sin(v * Math.PI);

      const x = Math.sin(theta) * (rx + frontDrape);
      const z = Math.cos(theta) * (rz + frontDrape) + 0.008;
      positions.push(x, y, z);
      uvs.push(u * 2, v * 2);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = (iv + 1) * stride + iu;
      const c = (iv + 1) * stride + (iu + 1);
      const d = iv * stride + (iu + 1);
      indices.push(a, d, b, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a richly detailed, articulated, full 360-degree procedural 3D character figurine
 * faithfully matching Harkirat Singh's stylized avatar portrait:
 * - Authentic Patiala-Shahi Royal Cobalt Sikh turban with terraced overlapping diagonal pleats
 *   (left-over-right crossing seam, forehead inverted-V arch, charcoal under-turban "fifty", & 360° back wrap)
 * - Sculpted Pixar-style head with recessed sockets, rich amber-brown eyes with dual catchlights,
 *   sculpted eyelids & brows, warm smile with teeth, handlebar mustache & groomed dark beard
 * - Unbuttoned tailored slate-navy blazer with sculpted notched lapels, lapel buttonhole,
 *   welt & flap pockets, rimmed horn front buttons, triple kissing cuff buttons, elbow folds & back vent
 * - Crisp light-gray open-collar dress shirt with placket, buttons & peeking cuffs
 * - Tailored dark-navy trousers with pressed vertical creases, fly seam, pocket trim & ankle break
 * - Expressive sculpted hands (knuckles/nails) & sleek glossy black cap-toe Oxford dress shoes
 */
export function buildProceduralCharacter(isSoftwareGl: boolean): BuiltProceduralCharacter {
  const disposables: Array<{ dispose: () => void }> = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.push(t);
    return t;
  };

  // --- PROCEDURAL PBR TEXTURES & MATERIALS ---
  const turbanBump = trackTex(createFabricBumpTexture(8, 0.2, true));
  const woolBump = trackTex(createFabricBumpTexture(7, 0.13, false));
  const beardBump = trackTex(createBeardBumpTexture());

  const matTurban = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.44,
      metalness: 0.06,
      bumpMap: turbanBump,
      bumpScale: 0.009,
    }),
  );
  const matUnderTurban = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1c1e26,
      roughness: 0.78,
      metalness: 0.04,
      bumpMap: turbanBump,
      bumpScale: 0.005,
    }),
  );
  const matHeadSkin = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.46,
      metalness: 0.01,
    }),
  );
  const matSkin = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe8a47f,
      roughness: 0.48,
      metalness: 0.01,
    }),
  );
  const matSkinWarm = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd88e6b,
      roughness: 0.52,
      metalness: 0.01,
    }),
  );
  const matNail = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf2c5ad,
      roughness: 0.28,
      metalness: 0.02,
    }),
  );
  const matBeardSculpted = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.8,
      metalness: 0.02,
      bumpMap: beardBump,
      bumpScale: 0.012,
      side: THREE.DoubleSide,
    }),
  );
  const matBeardSolid = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x291a13,
      roughness: 0.78,
      metalness: 0.02,
      bumpMap: beardBump,
      bumpScale: 0.01,
    }),
  );
  const matSclera = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf9fafc,
      roughness: 0.12,
      metalness: 0.0,
    }),
  );
  const matIrisOuter = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x24120b,
      roughness: 0.1,
      metalness: 0.04,
    }),
  );
  const matIrisInner = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b2a19,
      roughness: 0.14,
      metalness: 0.04,
    }),
  );
  const matPupil = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0d0705,
      roughness: 0.06,
      metalness: 0.08,
    }),
  );
  const matCatchlight = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
    }),
  );
  const matTeeth = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfefefe,
      roughness: 0.18,
      metalness: 0.0,
    }),
  );
  const matBlazer = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2d3a52,
      roughness: 0.6,
      metalness: 0.08,
      bumpMap: woolBump,
      bumpScale: 0.0055,
    }),
  );
  const matBlazerTrim = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x243045,
      roughness: 0.56,
      metalness: 0.1,
      bumpMap: woolBump,
      bumpScale: 0.0055,
    }),
  );
  const matSeamDark = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x161e2d,
      roughness: 0.72,
      metalness: 0.06,
    }),
  );
  const matTrousers = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x222c40,
      roughness: 0.64,
      metalness: 0.06,
      bumpMap: woolBump,
      bumpScale: 0.005,
    }),
  );
  const matShirt = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe3e8f0,
      roughness: 0.46,
      metalness: 0.02,
    }),
  );
  const matShirtPlacket = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd4dce6,
      roughness: 0.48,
      metalness: 0.02,
    }),
  );
  const matShirtButton = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4f7fb,
      roughness: 0.22,
      metalness: 0.12,
    }),
  );
  const matPocketSquare = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf5f7fa,
      roughness: 0.4,
      metalness: 0.04,
    }),
  );
  const matBeltLeather = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x14171e,
      roughness: 0.28,
      metalness: 0.12,
    }),
  );
  const matBuckle = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbac4d4,
      roughness: 0.24,
      metalness: 0.88,
    }),
  );
  const matButton = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x141923,
      roughness: 0.24,
      metalness: 0.3,
    }),
  );
  const matButtonRim = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2a3345,
      roughness: 0.3,
      metalness: 0.35,
    }),
  );
  const matShoe = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x171b23,
      roughness: 0.2,
      metalness: 0.15,
      clearcoat: isSoftwareGl ? 0 : 0.82,
      clearcoatRoughness: 0.18,
    }),
  );
  const matShoeToe = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x12161d,
      roughness: 0.16,
      metalness: 0.18,
      clearcoat: isSoftwareGl ? 0 : 0.9,
      clearcoatRoughness: 0.14,
    }),
  );
  const matSole = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0b0e14,
      roughness: 0.84,
      metalness: 0.04,
    }),
  );
  const matWelt = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262120,
      roughness: 0.65,
      metalness: 0.08,
    }),
  );

  const solidGroup = new THREE.Group();
  solidGroup.name = 'Harkirat3DCharacter';

  const makeMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos?: [number, number, number],
    rot?: [number, number, number],
    scale?: [number, number, number],
  ) => {
    const mesh = new THREE.Mesh(geo, mat);
    if (pos) mesh.position.set(...pos);
    if (rot) mesh.rotation.set(...rot);
    if (scale) mesh.scale.set(...scale);
    mesh.castShadow = !isSoftwareGl;
    mesh.receiveShadow = !isSoftwareGl;
    return mesh;
  };

  // Helper to build a detailed rimmed 2-layer horn suit button
  const btnBodyGeo = trackGeo(new THREE.CylinderGeometry(0.0145, 0.0155, 0.008, 20));
  const btnRimGeo = trackGeo(new THREE.TorusGeometry(0.0125, 0.0024, 8, 20));
  const makeSuitButton = (
    pos: [number, number, number],
    rot: [number, number, number],
    btnScale = 1.0,
  ) => {
    const grp = new THREE.Group();
    grp.position.set(...pos);
    grp.rotation.set(...rot);
    grp.scale.setScalar(btnScale);
    grp.add(makeMesh(btnBodyGeo, matButton, [0, 0, 0], [Math.PI / 2, 0, 0]));
    grp.add(makeMesh(btnRimGeo, matButtonRim, [0, 0, 0.0042]));
    return grp;
  };

  // =========================================================================
  // 1. SLEEK CAP-TOE OXFORD BLACK LEATHER DRESS SHOES (Grounded flush at y = 0.0)
  // =========================================================================
  const buildShoe = (side: -1 | 1): THREE.Group => {
    const shoe = new THREE.Group();

    // Rubberized outsole flush at y = 0 + leather welt trim strip
    const soleGeo = trackGeo(new THREE.BoxGeometry(0.126, 0.018, 0.298));
    shoe.add(makeMesh(soleGeo, matSole, [0, 0.009, 0.048]));

    const weltGeo = trackGeo(new THREE.BoxGeometry(0.129, 0.007, 0.301));
    shoe.add(makeMesh(weltGeo, matWelt, [0, 0.02, 0.048]));

    // Stacked dress heel block
    const heelGeo = trackGeo(new THREE.BoxGeometry(0.118, 0.032, 0.092));
    shoe.add(makeMesh(heelGeo, matSole, [0, 0.016, -0.064]));

    // Sleek leather shoe body (quarter + vamp)
    const vampGeo = trackGeo(new THREE.CapsuleGeometry(0.06, 0.148, 12, 22));
    shoe.add(
      makeMesh(vampGeo, matShoe, [0, 0.059, 0.044], [Math.PI / 2, 0, 0], [1.02, 1.0, 0.72]),
    );

    // High-gloss Oxford cap-toe box + subtle stitched cap-toe ridge
    const toeGeo = trackGeo(new THREE.SphereGeometry(0.061, 22, 16));
    shoe.add(makeMesh(toeGeo, matShoeToe, [0, 0.047, 0.146], [0, 0, 0], [0.96, 0.57, 1.28]));

    const capSeamGeo = trackGeo(new THREE.TorusGeometry(0.056, 0.0028, 8, 22, Math.PI));
    shoe.add(makeMesh(capSeamGeo, matSole, [0, 0.046, 0.115], [0.22, 0, 0], [1.02, 0.72, 1.0]));

    // Structured heel counter & padded ankle collar
    const collarGeo = trackGeo(new THREE.CylinderGeometry(0.056, 0.064, 0.072, 22));
    shoe.add(makeMesh(collarGeo, matShoe, [0, 0.083, -0.045]));

    const collarRimGeo = trackGeo(new THREE.TorusGeometry(0.056, 0.006, 8, 22));
    shoe.add(makeMesh(collarRimGeo, matShoeToe, [0, 0.114, -0.045], [Math.PI / 2 + 0.15, 0, 0]));

    // 4 Crisp laced Oxford eyelets across the instep
    const laceGeo = trackGeo(new THREE.CapsuleGeometry(0.004, 0.044, 4, 8));
    for (let i = 0; i < 4; i++) {
      shoe.add(
        makeMesh(
          laceGeo,
          matSole,
          [0, 0.091 - i * 0.0075, 0.025 + i * 0.02],
          [0, 0, Math.PI / 2],
        ),
      );
    }

    shoe.rotation.y = side === -1 ? -0.06 : 0.74;
    return shoe;
  };

  const rightShoe = buildShoe(-1);
  rightShoe.position.set(-0.148, 0, 0.015);
  solidGroup.add(rightShoe);

  const leftShoe = buildShoe(1);
  leftShoe.position.set(0.155, 0, -0.01);
  solidGroup.add(leftShoe);

  // =========================================================================
  // 2. SLIM-TAILORED MIDNIGHT-NAVY TROUSERS (Flat-Front, Pressed Creases & Dress Belt)
  // =========================================================================
  const rightLegGeo = trackGeo(
    createTaperedTube(
      [
        new THREE.Vector3(-0.142, 0.085, -0.01),
        new THREE.Vector3(-0.136, 0.48, 0.006),
        new THREE.Vector3(-0.128, 0.85, 0.004),
        new THREE.Vector3(-0.114, 1.015, -0.004),
      ],
      0.068,
      0.115,
      34,
      26,
      { ellipticalZ: 1.06, frontCrease: 0.01, ankleBreak: true },
    ),
  );
  solidGroup.add(makeMesh(rightLegGeo, matTrousers));

  const leftLegGeo = trackGeo(
    createTaperedTube(
      [
        new THREE.Vector3(0.146, 0.085, -0.016),
        new THREE.Vector3(0.14, 0.48, 0.006),
        new THREE.Vector3(0.13, 0.85, 0.004),
        new THREE.Vector3(0.114, 1.015, -0.004),
      ],
      0.068,
      0.115,
      34,
      26,
      { ellipticalZ: 1.06, frontCrease: 0.01, ankleBreak: true },
    ),
  );
  solidGroup.add(makeMesh(leftLegGeo, matTrousers));

  // Crisp tailored hem cuffs resting cleanly above Oxford shoes
  const hemRingGeo = trackGeo(new THREE.TorusGeometry(0.07, 0.006, 8, 24));
  solidGroup.add(makeMesh(hemRingGeo, matTrousers, [-0.142, 0.092, -0.008], [Math.PI / 2, 0, 0]));
  solidGroup.add(makeMesh(hemRingGeo, matTrousers, [0.146, 0.092, -0.014], [Math.PI / 2, 0, 0]));

  // Sleek flat-front tailored hip & waist bridge (no blobby sphere bulge!)
  const hipProfile = [
    new THREE.Vector2(0.0, 0.91),
    new THREE.Vector2(0.215, 0.94),
    new THREE.Vector2(0.228, 1.02),
    new THREE.Vector2(0.222, 1.115),
    new THREE.Vector2(0.0, 1.115),
  ];
  const hipGeo = trackGeo(new THREE.LatheGeometry(hipProfile, 38));
  solidGroup.add(makeMesh(hipGeo, matTrousers, [0, 0, -0.002], [0, 0, 0], [1.02, 1.0, 0.66]));

  // Subtle front trouser fly stitch line
  const flySeamGeo = trackGeo(new THREE.BoxGeometry(0.006, 0.135, 0.006));
  solidGroup.add(makeMesh(flySeamGeo, matSeamDark, [0.002, 0.995, 0.148]));

  // Sleek black leather dress belt + minimalist brushed-silver rectangular buckle peeking at waist!
  const beltGeo = trackGeo(new THREE.CylinderGeometry(0.226, 0.227, 0.036, 38));
  solidGroup.add(makeMesh(beltGeo, matBeltLeather, [0, 1.092, -0.002], [0, 0, 0], [1.02, 1, 0.675]));

  const buckleFrameGeo = trackGeo(new THREE.BoxGeometry(0.052, 0.042, 0.01));
  solidGroup.add(makeMesh(buckleFrameGeo, matBuckle, [0, 1.092, 0.153]));
  const buckleInnerGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.028, 0.012));
  solidGroup.add(makeMesh(buckleInnerGeo, matBeltLeather, [0, 1.092, 0.153]));
  const buckleProngGeo = trackGeo(new THREE.BoxGeometry(0.022, 0.005, 0.014));
  solidGroup.add(makeMesh(buckleProngGeo, matBuckle, [-0.006, 1.092, 0.153]));

  // Crisp side trouser pocket welt where right hand tucks cleanly inside
  const pocketSlitGeo = trackGeo(new THREE.BoxGeometry(0.011, 0.13, 0.01));
  solidGroup.add(makeMesh(pocketSlitGeo, matSeamDark, [-0.208, 0.995, 0.082], [0.1, -0.42, -0.14]));

  // =========================================================================
  // 3. CRISP ICE-WHITE / COOL-GRAY OPEN-COLLAR DRESS SHIRT (True V-Neck & Spread Collar)
  // =========================================================================
  const tailoredShirtGeo = trackGeo(createTailoredShirtGeometry());
  solidGroup.add(makeMesh(tailoredShirtGeo, matShirt));

  // Crisp pressed center placket strip + fine seam + 4 lustrous pearl buttons
  const placketGeo = trackGeo(new THREE.BoxGeometry(0.025, 0.445, 0.008));
  solidGroup.add(makeMesh(placketGeo, matShirtPlacket, [0.003, 1.335, 0.159]));

  const placketEdgeGeo = trackGeo(new THREE.BoxGeometry(0.0025, 0.445, 0.01));
  solidGroup.add(makeMesh(placketEdgeGeo, matSeamDark, [-0.01, 1.335, 0.16]));

  const shirtBtnGeo = trackGeo(new THREE.CylinderGeometry(0.0075, 0.0075, 0.005, 16));
  for (let i = 0; i < 4; i++) {
    solidGroup.add(
      makeMesh(shirtBtnGeo, matShirtButton, [0.003, 1.505 - i * 0.115, 0.164], [Math.PI / 2, 0, 0]),
    );
  }

  // Sculpted warm neck rising naturally out of the open V-collar (zero floating cone!)
  const neckVGeo = trackGeo(new THREE.CylinderGeometry(0.074, 0.088, 0.22, 28));
  solidGroup.add(makeMesh(neckVGeo, matSkinWarm, [0, 1.665, 0.014], [0.08, 0, 0]));

  // Crisp wrap-around dress-shirt collar stand + cleanly angled Italian spread collar points
  const collarStandGeo = trackGeo(new THREE.TorusGeometry(0.092, 0.017, 14, 36, Math.PI * 1.48));
  solidGroup.add(
    makeMesh(
      collarStandGeo,
      matShirt,
      [0, 1.675, 0.008],
      [Math.PI / 2 + 0.14, 0, Math.PI * 0.76],
    ),
  );

  const collarLeafShape = new THREE.Shape();
  collarLeafShape.moveTo(0, 0);
  collarLeafShape.lineTo(0.064, -0.016);
  collarLeafShape.lineTo(0.048, -0.096);
  collarLeafShape.lineTo(-0.006, -0.06);
  collarLeafShape.closePath();
  const collarLeafGeo = trackGeo(
    new THREE.ExtrudeGeometry(collarLeafShape, {
      depth: 0.01,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    }),
  );
  solidGroup.add(
    makeMesh(collarLeafGeo, matShirt, [0.046, 1.682, 0.096], [0.22, 0.44, -0.24]),
  );
  solidGroup.add(
    makeMesh(collarLeafGeo, matShirt, [-0.046, 1.682, 0.096], [0.22, -0.44, 0.24], [-1, 1, 1]),
  );

  // =========================================================================
  // 4. BESPOKE MIDNIGHT-NAVY BLAZER (Structured Shoulders, Conforming Lapels & Pocket Square)
  // =========================================================================
  const blazerGeo = trackGeo(createSculptedBlazerGeometry());
  solidGroup.add(makeMesh(blazerGeo, matBlazer));

  // Tailored back blazer collar hugging behind the dress shirt collar stand
  const backCollarGeo = trackGeo(new THREE.TorusGeometry(0.114, 0.022, 14, 36, Math.PI * 1.16));
  solidGroup.add(
    makeMesh(
      backCollarGeo,
      matBlazerTrim,
      [0, 1.682, -0.006],
      [Math.PI / 2 + 0.14, 0, Math.PI * 0.92],
    ),
  );

  // Surface-conforming 3D Sculpted Notched Lapels (zero floating gap or chest clipping!)
  solidGroup.add(makeMesh(trackGeo(createTailoredLapelGeometry(1)), matBlazerTrim));
  solidGroup.add(makeMesh(trackGeo(createTailoredLapelGeometry(-1)), matBlazerTrim));

  // Crisp lapel buttonhole on viewer's right (wearer's left) lapel
  const [lhx, lhy, lhz] = sampleBlazerPoint(0.56, 0.81, 0.011);
  const lapelHoleGeo = trackGeo(new THREE.BoxGeometry(0.022, 0.004, 0.004));
  solidGroup.add(makeMesh(lapelHoleGeo, matSeamDark, [lhx, lhy, lhz], [0, 0.42, -0.24]));

  // Twin detailed horn blazer buttons positioned directly on the viewer's left front edge!
  const [b1x, b1y, b1z] = sampleBlazerPoint(-0.24, 0.45, 0.004);
  const [b2x, b2y, b2z] = sampleBlazerPoint(-0.24, 0.28, 0.004);
  solidGroup.add(makeSuitButton([b1x, b1y, b1z], [0, -0.22, 0], 0.95));
  solidGroup.add(makeSuitButton([b2x, b2y, b2z], [0, -0.22, 0], 0.95));

  // Breast welt pocket on viewer's right chest + crisp folded white presidential pocket square!
  const [wpx, wpy, wpz] = sampleBlazerPoint(0.64, 0.72, 0.005);
  const weltGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.014, 0.01));
  solidGroup.add(makeMesh(weltGeo, matBlazerTrim, [wpx, wpy, wpz], [0, 0.46, -0.06]));
  const weltSlitGeo = trackGeo(new THREE.BoxGeometry(0.092, 0.0035, 0.008));
  solidGroup.add(makeMesh(weltSlitGeo, matSeamDark, [wpx, wpy - 0.008, wpz + 0.001], [0, 0.46, -0.06]));

  // Razor-crisp presidential flat-folded white pocket square peeking cleanly 8mm above welt
  const pocketSqGeo = trackGeo(new THREE.BoxGeometry(0.072, 0.014, 0.005));
  solidGroup.add(
    makeMesh(pocketSqGeo, matPocketSquare, [wpx - 0.002, wpy + 0.011, wpz - 0.001], [0, 0.46, -0.05]),
  );

  // Twin angled tailored hip flap pockets conforming cleanly to the jacket skirt
  const [flx, fly, flz] = sampleBlazerPoint(-0.76, 0.27, 0.004);
  const [frx, fry, frz] = sampleBlazerPoint(0.76, 0.27, 0.004);
  const flapGeo = trackGeo(new THREE.BoxGeometry(0.118, 0.026, 0.012));
  const flapShadowGeo = trackGeo(new THREE.BoxGeometry(0.116, 0.0045, 0.01));
  solidGroup.add(makeMesh(flapGeo, matBlazerTrim, [flx, fly, flz], [0, -0.56, 0.08]));
  solidGroup.add(makeMesh(flapShadowGeo, matSeamDark, [flx, fly - 0.014, flz], [0, -0.56, 0.08]));
  solidGroup.add(makeMesh(flapGeo, matBlazerTrim, [frx, fry, frz], [0, 0.56, -0.08]));
  solidGroup.add(makeMesh(flapShadowGeo, matSeamDark, [frx, fry - 0.014, frz], [0, 0.56, -0.08]));

  // Tailored rear center seam line
  const backSeamGeo = trackGeo(new THREE.BoxGeometry(0.008, 0.65, 0.006));
  solidGroup.add(makeMesh(backSeamGeo, matSeamDark, [0, 1.32, -0.168]));

  // =========================================================================
  // 5. STRUCTURED TAILORED SHOULDERS, SLIM SLEEVES & CONFIDENT POSE
  // =========================================================================
  // Smooth tailored roped sleevehead caps joining seamlessly into the squared shoulder crown
  const shoulderCapGeo = trackGeo(new THREE.SphereGeometry(0.086, 24, 18));
  solidGroup.add(
    makeMesh(shoulderCapGeo, matBlazer, [-0.285, 1.568, -0.004], [0, 0, -0.14], [0.95, 0.92, 1.04]),
  );
  solidGroup.add(
    makeMesh(shoulderCapGeo, matBlazer, [0.285, 1.568, -0.004], [0, 0, 0.14], [0.95, 0.92, 1.04]),
  );

  // Right Arm (Viewer's Left): Slim tailored bent sleeve with inner elbow creases, hand in pocket
  const rightArmPts = [
    new THREE.Vector3(-0.292, 1.565, -0.004),
    new THREE.Vector3(-0.366, 1.31, 0.012),
    new THREE.Vector3(-0.322, 1.11, 0.064),
    new THREE.Vector3(-0.228, 1.024, 0.092),
  ];
  const rightSleeveGeo = trackGeo(
    createTaperedTube(rightArmPts, 0.082, 0.056, 34, 24, {
      elbowFolds: { uCenter: 0.45, amplitude: 0.0055, innerDirX: 1 },
    }),
  );
  solidGroup.add(makeMesh(rightSleeveGeo, matBlazer));

  // Crisp peeking dress-shirt barrel cuff + kissing wrist buttons + hand in pocket
  const rightCuffGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.049, 0.034, 22));
  solidGroup.add(
    makeMesh(rightCuffGeo, matShirt, [-0.224, 1.02, 0.094], [0.2, 0.18, 0.94]),
  );

  for (let b = 0; b < 3; b++) {
    solidGroup.add(
      makeSuitButton(
        [-0.27 - b * 0.017, 1.046 + b * 0.013, 0.074 - b * 0.008],
        [0, -1.25, 0],
        0.48,
      ),
    );
  }

  const tuckedHandGeo = trackGeo(new THREE.SphereGeometry(0.042, 18, 14));
  solidGroup.add(
    makeMesh(tuckedHandGeo, matSkin, [-0.202, 1.004, 0.1], [0, 0, 0], [0.85, 1.02, 0.66]),
  );
  const pocketThumbGeo = trackGeo(new THREE.CapsuleGeometry(0.0105, 0.032, 6, 10));
  solidGroup.add(
    makeMesh(pocketThumbGeo, matSkinWarm, [-0.192, 1.014, 0.122], [0.35, 0.25, -0.45]),
  );

  // Left Arm (Viewer's Right): Sleek tailored natural drape down side
  const leftArmPts = [
    new THREE.Vector3(0.292, 1.565, -0.004),
    new THREE.Vector3(0.338, 1.31, 0.008),
    new THREE.Vector3(0.356, 1.06, 0.034),
  ];
  const leftSleeveGeo = trackGeo(createTaperedTube(leftArmPts, 0.082, 0.055, 30, 24));
  solidGroup.add(makeMesh(leftSleeveGeo, matBlazer));

  const leftCuffGeo = trackGeo(new THREE.CylinderGeometry(0.051, 0.049, 0.034, 22));
  solidGroup.add(makeMesh(leftCuffGeo, matShirt, [0.358, 1.04, 0.036], [0.1, 0, -0.06]));

  for (let b = 0; b < 3; b++) {
    solidGroup.add(
      makeSuitButton([0.409, 1.092 + b * 0.021, 0.012], [0, Math.PI * 0.52, 0], 0.48),
    );
  }

  // Detailed Sculpted Pixar Left Hand (palm, wrist heel, knuckles, 4 articulated fingers + nails + thumb)
  const leftHand = new THREE.Group();
  leftHand.position.set(0.362, 0.985, 0.048);
  leftHand.rotation.set(0.12, -0.15, -0.12);

  const palmGeo = trackGeo(new THREE.SphereGeometry(0.046, 20, 16));
  leftHand.add(makeMesh(palmGeo, matSkin, [0, 0, 0], [0, 0, 0], [0.84, 1.12, 0.56]));

  const knuckleGeo = trackGeo(new THREE.SphereGeometry(0.0105, 10, 8));
  const fingerUpperGeo = trackGeo(new THREE.CapsuleGeometry(0.0095, 0.026, 6, 12));
  const fingerTipGeo = trackGeo(new THREE.CapsuleGeometry(0.0082, 0.022, 6, 12));
  const nailGeo = trackGeo(new THREE.SphereGeometry(0.0055, 8, 6));

  for (let f = 0; f < 4; f++) {
    const fScale = f === 0 ? 0.94 : f === 1 ? 1.05 : f === 2 ? 0.98 : 0.82;
    const fx = 0.022 - f * 0.0145;
    const fz = 0.006 + (f === 1 || f === 2 ? 0.005 : 0);

    // Knuckle bump
    leftHand.add(makeMesh(knuckleGeo, matSkinWarm, [fx, -0.038, fz + 0.006]));
    // Upper phalanx
    leftHand.add(
      makeMesh(
        fingerUpperGeo,
        matSkin,
        [fx, -0.056 * fScale, fz + 0.007],
        [0.18, 0, -0.08],
        [1, fScale, 1],
      ),
    );
    // Slightly curled distal tip + subtle fingernail
    leftHand.add(
      makeMesh(
        fingerTipGeo,
        matSkin,
        [fx - 0.002, -0.082 * fScale, fz + 0.015],
        [0.44, 0, -0.12],
        [1, fScale, 1],
      ),
    );
    leftHand.add(
      makeMesh(
        nailGeo,
        matNail,
        [fx - 0.002, -0.092 * fScale, fz + 0.021],
        [0.44, 0, 0],
        [0.85, 1.1, 0.45],
      ),
    );
  }

  const thumbGeo = trackGeo(new THREE.CapsuleGeometry(0.0115, 0.038, 6, 12));
  leftHand.add(makeMesh(thumbGeo, matSkin, [-0.038, -0.022, 0.02], [0.28, 0, 0.52]));
  leftHand.add(
    makeMesh(nailGeo, matNail, [-0.048, -0.038, 0.029], [0.28, -0.4, 0.52], [0.95, 1.1, 0.45]),
  );
  solidGroup.add(leftHand);

  // =========================================================================
  // 6. SCULPTED PIXAR HEAD, EXPRESSIVE EYES, SMILE, MUSTACHE & BEARD
  // =========================================================================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.855, 0.016);
  solidGroup.add(headGroup);

  const sculptedHeadGeo = trackGeo(createSculptedHeadGeometry());
  headGroup.add(makeMesh(sculptedHeadGeo, matHeadSkin));

  // Sculpted ears with inner concha depth peeking softly beneath turban edges
  const earGeo = trackGeo(new THREE.SphereGeometry(0.035, 16, 14));
  const earInnerGeo = trackGeo(new THREE.SphereGeometry(0.018, 12, 10));
  for (const side of [-1, 1] as const) {
    headGroup.add(
      makeMesh(earGeo, matSkinWarm, [side * 0.164, -0.01, -0.015], [0, 0, -side * 0.14], [0.48, 1.15, 0.72]),
    );
    headGroup.add(
      makeMesh(earInnerGeo, matSkinWarm, [side * 0.171, -0.012, -0.008], [0, 0, 0], [0.35, 0.9, 0.6]),
    );
  }

  // Expressive Almond Pixar Eyes (multi-ring warm brown iris + limbal ring + dual catchlights + sculpted upper lid)
  const scleraGeo = trackGeo(new THREE.SphereGeometry(0.026, 22, 18));
  const irisOuterGeo = trackGeo(new THREE.SphereGeometry(0.0168, 20, 16));
  const irisInnerGeo = trackGeo(new THREE.SphereGeometry(0.0145, 20, 16));
  const pupilGeo = trackGeo(new THREE.SphereGeometry(0.0088, 16, 12));
  const catchGeo = trackGeo(new THREE.SphereGeometry(0.0046, 10, 8));
  const catchSmallGeo = trackGeo(new THREE.SphereGeometry(0.0023, 8, 8));

  for (const side of [-1, 1] as const) {
    const ex = side * 0.056;
    const ey = 0.028;
    const ez = 0.136;

    headGroup.add(makeMesh(scleraGeo, matSclera, [ex, ey, ez], [0, side * 0.12, 0], [1.14, 0.84, 0.76]));
    headGroup.add(makeMesh(irisOuterGeo, matIrisOuter, [ex + side * 0.001, ey, ez + 0.0115], [0, side * 0.12, 0], [1, 1, 0.65]));
    headGroup.add(makeMesh(irisInnerGeo, matIrisInner, [ex + side * 0.001, ey, ez + 0.0142], [0, side * 0.12, 0], [1, 1, 0.58]));
    headGroup.add(makeMesh(pupilGeo, matPupil, [ex + side * 0.001, ey, ez + 0.0185], [0, side * 0.12, 0], [1, 1, 0.48]));

    headGroup.add(makeMesh(catchGeo, matCatchlight, [ex + 0.0065, ey + 0.0055, ez + 0.0235]));
    headGroup.add(makeMesh(catchSmallGeo, matCatchlight, [ex - 0.005, ey - 0.0045, ez + 0.023]));

    // Soft sculpted skin upper eyelid fold hugging neatly over the lash line
    const upperLidPts = [
      new THREE.Vector3(ex - side * 0.03, ey + 0.009, ez + 0.011),
      new THREE.Vector3(ex, ey + 0.025, ez + 0.02),
      new THREE.Vector3(ex + side * 0.031, ey + 0.006, ez + 0.007),
    ];
    headGroup.add(
      makeMesh(trackGeo(createTaperedTube(upperLidPts, 0.0048, 0.0042, 16, 10)), matSkinWarm),
    );

    // Symmetrical dark upper lash line
    const lashPts = [
      new THREE.Vector3(ex - side * 0.029, ey + 0.003, ez + 0.014),
      new THREE.Vector3(ex, ey + 0.0185, ez + 0.022),
      new THREE.Vector3(ex + side * 0.03, ey + 0.001, ez + 0.01),
    ];
    headGroup.add(
      makeMesh(trackGeo(createTaperedTube(lashPts, 0.0038, 0.003, 16, 10)), matBeardSolid),
    );
  }

  // Groomed thick dark arched eyebrows
  const browPtsL = [
    new THREE.Vector3(-0.094, 0.061, 0.139),
    new THREE.Vector3(-0.059, 0.076, 0.16),
    new THREE.Vector3(-0.022, 0.065, 0.165),
  ];
  const browPtsR = browPtsL.map((p) => new THREE.Vector3(-p.x, p.y, p.z));
  headGroup.add(makeMesh(trackGeo(createTaperedTube(browPtsL, 0.0068, 0.011, 18, 12)), matBeardSolid));
  headGroup.add(makeMesh(trackGeo(createTaperedTube(browPtsR, 0.0068, 0.011, 18, 12)), matBeardSolid));

  // Warm Confident Smile — bright curved upper teeth seated cleanly in the sculpted mouth cavity
  const teethPts = [
    new THREE.Vector3(-0.034, -0.064, 0.141),
    new THREE.Vector3(-0.017, -0.072, 0.151),
    new THREE.Vector3(0.0, -0.074, 0.154),
    new THREE.Vector3(0.017, -0.072, 0.151),
    new THREE.Vector3(0.034, -0.064, 0.141),
  ];
  headGroup.add(
    makeMesh(trackGeo(createTaperedTube(teethPts, 0.008, 0.008, 20, 12, { ellipticalZ: 0.68 })), matTeeth),
  );

  // Full Sculpted Groomed Beard (close-cropped, razor-sharp barbershop contour)
  const sculptedBeardGeo = trackGeo(createSculptedBeardGeometry());
  headGroup.add(makeMesh(sculptedBeardGeo, matBeardSculpted));

  // Neat sculpted dark soul-patch tuck directly beneath lower lip
  const soulPatchGeo = trackGeo(new THREE.SphereGeometry(0.012, 12, 10));
  headGroup.add(
    makeMesh(soulPatchGeo, matBeardSolid, [0, -0.101, 0.155], [0, 0, 0], [1.05, 0.8, 0.5]),
  );

  // Sleek, neatly groomed Handlebar Mustache with crisp philtrum arch & finely curled tips
  const stacheL = [
    new THREE.Vector3(-0.002, -0.055, 0.171),
    new THREE.Vector3(-0.027, -0.05, 0.17),
    new THREE.Vector3(-0.061, -0.064, 0.155),
    new THREE.Vector3(-0.087, -0.068, 0.138),
    new THREE.Vector3(-0.105, -0.053, 0.125),
  ];
  const stacheR = stacheL.map((p) => new THREE.Vector3(-p.x, p.y, p.z));
  headGroup.add(makeMesh(trackGeo(createTaperedTube(stacheL, 0.0135, 0.0038, 22, 14)), matBeardSolid));
  headGroup.add(makeMesh(trackGeo(createTaperedTube(stacheR, 0.0135, 0.0038, 22, 14)), matBeardSolid));

  // =========================================================================
  // 7. LAYERED 3D PATIALA-SHAHI ROYAL COBALT SIKH TURBAN + UNDER-TURBAN FIFTY
  // =========================================================================
  // Snug dark charcoal under-turban ("fifty") sitting cleanly above the forehead hairline
  const fiftyGeo = trackGeo(
    new THREE.SphereGeometry(0.172, 34, 18, 0, Math.PI * 2, 0, Math.PI * 0.36),
  );
  headGroup.add(
    makeMesh(fiftyGeo, matUnderTurban, [0, 0.016, 0.004], [0, 0, 0], [0.99, 1.18, 1.01]),
  );

  // Multi-layered physical 3D Patiala-Shahi cloth-wrap turban matching the reference portrait
  headGroup.add(buildPatialaTurbanGroup(matTurban, trackGeo, makeMesh));

  // =========================================================================
  // 8. DERIVE BIO-SCAN WIREFRAME OVERLAY & 360° SURFACE POINT CLOUD
  // =========================================================================
  solidGroup.updateMatrixWorld(true);

  const wireMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    }),
  );

  const wireframeGroup = new THREE.Group();
  const cloudPos: number[] = [];
  const cloudCol: number[] = [];
  const tmpV = new THREE.Vector3();
  const tmpColor = new THREE.Color();

  solidGroup.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;

    const wMesh = new THREE.Mesh(obj.geometry, wireMat);
    wMesh.matrixAutoUpdate = false;
    wMesh.matrix.copy(obj.matrixWorld);
    wireframeGroup.add(wMesh);

    const posAttr = obj.geometry.getAttribute('position');
    if (!posAttr) return;
    const colAttr = obj.geometry.getAttribute('color');

    const srcMat = obj.material as THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
    const hasMatColor = Boolean(srcMat && 'color' in srcMat && srcMat.color);

    const stride =
      posAttr.count > 8000 ? 10 : posAttr.count > 3000 ? 6 : posAttr.count > 1200 ? 4 : posAttr.count > 400 ? 2 : 1;
    for (let i = 0; i < posAttr.count; i += stride) {
      tmpV.fromBufferAttribute(posAttr, i).applyMatrix4(obj.matrixWorld);
      cloudPos.push(tmpV.x, tmpV.y, tmpV.z);

      if (colAttr) {
        tmpColor.setRGB(colAttr.getX(i), colAttr.getY(i), colAttr.getZ(i));
      } else if (hasMatColor && srcMat.color) {
        tmpColor.copy(srcMat.color);
      } else {
        tmpColor.setHex(0x10b981);
      }

      const edgeMix = Math.min(0.4, Math.hypot(tmpV.x, tmpV.z) * 0.65);
      const r = THREE.MathUtils.lerp(tmpColor.r, 0.08, edgeMix * 0.45);
      const g = THREE.MathUtils.lerp(tmpColor.g, 0.9, edgeMix * 0.45);
      const b = THREE.MathUtils.lerp(tmpColor.b, 0.72, edgeMix * 0.45);
      cloudCol.push(r, g, b);
    }
  });

  const cloudGeo = trackGeo(new THREE.BufferGeometry());
  cloudGeo.setAttribute('position', new THREE.Float32BufferAttribute(cloudPos, 3));
  cloudGeo.setAttribute('color', new THREE.Float32BufferAttribute(cloudCol, 3));

  const cloudMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.025,
      vertexColors: true,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.95,
    }),
  );
  const pointCloud = new THREE.Points(cloudGeo, cloudMat);

  return {
    solidGroup,
    wireframeGroup,
    pointCloud,
    disposables,
  };
}
