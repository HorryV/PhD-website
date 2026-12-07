import { useEffect, useRef } from 'react';
import type { ThemeMode } from '../hooks/usePortfolioPrefs';

interface MolecularCanvasProps {
  motionEnabled: boolean;
  theme: ThemeMode;
}

type ProteinSpecies = 'cytokine' | 'glycoprotein' | 'protease';

interface Mitochondrion {
  orbitAngle: number;
  orbitDistFrac: number;
  selfAngle: number;
  length: number;
  width: number;
  pulsePhase: number;
}

interface Lysosome {
  angle: number;
  distFrac: number;
  orbitSpeed: number;
  radius: number;
  phase: number;
}

interface MrnaTrack {
  angle: number;
  waveAmp: number;
  riboPhase: number;
  riboSpeed: number;
  species: ProteinSpecies;
}

interface TransportVesicle {
  stage: 'er-to-golgi' | 'golgi-to-membrane';
  progress: number;
  speed: number;
  targetAngle: number;
  species: ProteinSpecies;
  wobblePhase: number;
}

interface AtpSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface SecretedProtein {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotSpeed: number;
  scale: number;
  species: ProteinSpecies;
  sourceCellId: number;
  life: number;
  maxLife: number;
  phase: number;
}

interface CancerCell {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  rotation: number;
  rotSpeed: number;
  phase: number;
  hueVariant: 'emerald' | 'cyan' | 'hybrid';
  lobes: number;
  harmonics: [number, number, number];
  nucleusOffsetX: number;
  nucleusOffsetY: number;
  nucleusScale: number;
  golgiAngle: number;
  erAngle: number;
  depth: number;
  mitochondria: Mitochondrion[];
  lysosomes: Lysosome[];
  mrnaTracks: MrnaTrack[];
  vesicles: TransportVesicle[];
  atpSparks: AtpSpark[];
  membraneSignals: Array<{ angle: number; life: number; kind: 'exo' | 'receptor' }>;
}

const SPECIES_LIST: ProteinSpecies[] = ['cytokine', 'glycoprotein', 'protease'];

export function MolecularCanvas({ motionEnabled, theme }: MolecularCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let scrollOffset = window.scrollY;
    let pointerX = -9999;
    let pointerY = -9999;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const cellCount = width < 768 ? 4 : 6;
    const cells: CancerCell[] = Array.from({ length: cellCount }, (_, i) => {
      const variants: CancerCell['hueVariant'][] = ['emerald', 'cyan', 'hybrid'];
      const baseRadius = (width < 768 ? 82 : 114) + (i % 3) * 20;
      const erAngle = i * 1.15 + 0.4;
      const golgiAngle = erAngle + 1.95;

      // 3 active Mitochondria with folded cristae generating ATP sparks
      const mitochondria: Mitochondrion[] = Array.from({ length: 3 }, (__, m) => ({
        orbitAngle: erAngle + 2.95 + m * 1.35,
        orbitDistFrac: 0.6 + (m % 2) * 0.13,
        selfAngle: m * 1.1 + i * 0.6,
        length: baseRadius * (0.22 + (m % 2) * 0.04),
        width: baseRadius * 0.095,
        pulsePhase: m * 2.1 + i * 0.8,
      }));

      // 2 active Lysosomes / Endosomes patrolling cytoplasm
      const lysosomes: Lysosome[] = Array.from({ length: 2 }, (__, l) => ({
        angle: golgiAngle + 1.1 + l * 2.3,
        distFrac: 0.56 + l * 0.16,
        orbitSpeed: (l % 2 === 0 ? 1 : -1) * 0.0024,
        radius: baseRadius * (0.068 + l * 0.015),
        phase: l * 1.7 + i,
      }));

      // 2 active mRNA strands emerging from nuclear pores into Rough ER for ribosomal translation
      const mrnaTracks: MrnaTrack[] = Array.from({ length: 2 }, (__, tIdx) => ({
        angle: erAngle - 0.35 + tIdx * 0.72,
        waveAmp: 4.0 + tIdx * 1.4,
        riboPhase: (tIdx * 0.43 + i * 0.21) % 1,
        riboSpeed: 0.0028 + ((i + tIdx) % 3) * 0.0006,
        species: SPECIES_LIST[(i + tIdx) % 3],
      }));

      // Active vesicular trafficking: Rough ER -> Golgi -> Plasma Membrane Exocytosis
      const vesicles: TransportVesicle[] = [
        {
          stage: 'er-to-golgi',
          progress: (i * 0.27) % 1,
          speed: 0.0042,
          targetAngle: golgiAngle - 0.2,
          species: SPECIES_LIST[i % 3],
          wobblePhase: i * 1.3,
        },
        {
          stage: 'golgi-to-membrane',
          progress: (i * 0.31 + 0.4) % 1,
          speed: 0.0036,
          targetAngle: golgiAngle + 0.22,
          species: SPECIES_LIST[(i + 1) % 3],
          wobblePhase: i * 1.9 + 1.0,
        },
        {
          stage: 'golgi-to-membrane',
          progress: (i * 0.19 + 0.78) % 1,
          speed: 0.0032,
          targetAngle: golgiAngle - 0.35,
          species: SPECIES_LIST[(i + 2) % 3],
          wobblePhase: i * 2.4 + 2.0,
        },
      ];

      // Distribute cells across screen in interacting pairs/clusters
      const col = i % (width < 768 ? 2 : 3);
      const row = Math.floor(i / (width < 768 ? 2 : 3));
      const spacingX = width / (width < 768 ? 2 : 3);
      const spacingY = Math.max(360, height / 2);

      return {
        id: i,
        x: col * spacingX + spacingX * 0.5 + (i % 2 === 0 ? -28 : 28),
        y: row * spacingY + spacingY * 0.45 + (i % 3) * 30,
        vx: (i % 2 === 0 ? 1 : -1) * (0.09 + (i % 3) * 0.035),
        vy: (i % 3 === 0 ? -1 : 1) * (0.075 + (i % 2) * 0.03),
        baseRadius,
        rotation: i * 0.75,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * 0.00038,
        phase: i * 1.5,
        hueVariant: variants[i % 3],
        lobes: 3 + (i % 3),
        harmonics: [0.11 + (i % 3) * 0.02, 0.065, 0.035],
        nucleusOffsetX: -0.07,
        nucleusOffsetY: -0.05,
        nucleusScale: 0.3,
        golgiAngle,
        erAngle,
        depth: 0.68 + (i % 3) * 0.16,
        mitochondria,
        lysosomes,
        mrnaTracks,
        vesicles,
        atpSparks: [],
        membraneSignals: [],
      };
    });

    // Sort by depth so foreground 3D cells naturally layer over deeper ones
    cells.sort((a, b) => a.depth - b.depth);

    const maxProteins = width < 768 ? 22 : 36;
    const secretedProteins: SecretedProtein[] = Array.from({ length: maxProteins }, (_, i) => ({
      x: (i * 193.3 + 50) % width,
      y: (i * 141.7 + 70) % height,
      vx: (i % 2 === 0 ? 1 : -1) * (0.16 + (i % 4) * 0.05),
      vy: (i % 3 === 0 ? -1 : 1) * (0.14 + (i % 3) * 0.05),
      rotation: i * 0.85,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * 0.007,
      scale: 0.84 + (i % 4) * 0.14,
      species: SPECIES_LIST[i % 3],
      sourceCellId: -1,
      life: (i * 17) % 380,
      maxLife: 460 + (i % 4) * 70,
      phase: i * 0.7,
    }));

    const cellRadiusAt = (cell: CancerCell, angle: number, t: number) => {
      const [h1, h2, h3] = cell.harmonics;
      const w1 = Math.sin(angle * cell.lobes + t * 0.85 + cell.phase) * h1;
      const w2 = Math.cos(angle * (cell.lobes + 2) - t * 0.52 + cell.phase * 1.2) * h2;
      const w3 = Math.sin(angle * (cell.lobes * 2 + 1) + t * 1.25) * h3;
      return cell.baseRadius * (1 + w1 + w2 + w3);
    };

    const getCellScreenY = (cell: CancerCell) => {
      const parallaxY = scrollOffset * 0.055 * cell.depth;
      const wrapH = height + 380;
      return ((((cell.y - parallaxY) % wrapH) + wrapH) % wrapH) - 190;
    };

    const getSpeciesRgb = (species: ProteinSpecies, isDark: boolean) => {
      if (species === 'cytokine') return isDark ? '52, 211, 153' : '5, 150, 105';
      if (species === 'glycoprotein') return isDark ? '34, 211, 238' : '8, 145, 178';
      return isDark ? '167, 139, 250' : '99, 102, 241';
    };

    const drawFoldedProtein = (
      x: number,
      y: number,
      species: ProteinSpecies,
      scale: number,
      rot: number,
      alpha: number,
      isDark: boolean,
    ) => {
      const rgb = getSpeciesRgb(species, isDark);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);

      const halo = ctx.createRadialGradient(0, 0, 1, 0, 0, 14);
      halo.addColorStop(0, `rgba(${rgb}, ${alpha * 0.34})`);
      halo.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();

      if (species === 'cytokine') {
        // 3D-shaded 4-subunit folded cytokine globule
        const units = [
          [-3.1, -2.0, 3.0],
          [3.0, -1.7, 2.7],
          [-1.1, 2.9, 2.8],
          [2.5, 2.4, 2.3],
        ];
        for (const [ox, oy, r] of units) {
          const g = ctx.createRadialGradient(ox - 1, oy - 1, 0.4, ox, oy, r);
          g.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.65})`);
          g.addColorStop(0.45, `rgba(${rgb}, ${alpha * 0.85})`);
          g.addColorStop(1, `rgba(${rgb}, ${alpha * 0.25})`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ox, oy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (species === 'glycoprotein') {
        // Branched Y-shaped glycosylated signaling ligand
        ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.88})`;
        ctx.lineWidth = 1.45;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.lineTo(0, 0);
        ctx.lineTo(-5.5, -5.5);
        ctx.moveTo(0, 0);
        ctx.lineTo(5.5, -5.5);
        ctx.stroke();

        for (const [tx, ty] of [
          [-5.5, -5.5],
          [5.5, -5.5],
          [0, 6],
        ]) {
          ctx.beginPath();
          ctx.arc(tx, ty, 2.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.92})`;
          ctx.fill();
        }
      } else {
        // Hexameric secreted protease ring
        ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.72})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = Math.cos(a) * 5.2;
          const py = Math.sin(a) * 5.2;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 5.2, Math.sin(a) * 5.2, 1.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.8})`;
          ctx.fill();
        }
      }

      ctx.restore();
    };

    /**
     * Draws intercellular Tunneling Nanotubes (TNTs) & cytoplasmic signaling bridges
     * between neighboring cancer cells with live shuttling cargo vesicles.
     */
    const drawIntercellularBridges = (
      screenCoords: Array<{ cx: number; cy: number }>,
      isDark: boolean,
      t: number,
    ) => {
      const intensity = isDark ? 1 : 0.72;
      const bridgeRgb = isDark ? '34, 211, 238' : '8, 145, 178';
      const cargoRgb = isDark ? '52, 211, 153' : '5, 150, 105';

      for (let i = 0; i < cells.length; i++) {
        for (let j = i + 1; j < cells.length; j++) {
          const a = cells[i];
          const b = cells[j];
          const pa = screenCoords[i];
          const pb = screenCoords[j];
          const dx = pb.cx - pa.cx;
          const dy = pb.cy - pa.cy;
          const dist = Math.hypot(dx, dy);
          const maxBridgeDist = a.baseRadius + b.baseRadius + 240;

          if (dist < maxBridgeDist && dist > a.baseRadius + b.baseRadius - 30) {
            const strength = 1 - Math.max(0, (dist - (a.baseRadius + b.baseRadius)) / 240);
            const angleAB = Math.atan2(dy, dx);
            const angleBA = angleAB + Math.PI;

            const rA = cellRadiusAt(a, angleAB - a.rotation, t);
            const rB = cellRadiusAt(b, angleBA - b.rotation, t);

            const sx = pa.cx + Math.cos(angleAB) * rA;
            const sy = pa.cy + Math.sin(angleAB) * rA;
            const ex = pb.cx + Math.cos(angleBA) * rB;
            const ey = pb.cy + Math.sin(angleBA) * rB;

            // Gently arched tunneling nanotube membrane strand
            const mx = (sx + ex) * 0.5 - Math.sin(angleAB) * Math.sin(t * 0.9 + i + j) * 16;
            const my = (sy + ey) * 0.5 + Math.cos(angleAB) * Math.sin(t * 0.9 + i + j) * 16;

            // Outer soft glowing sheath of the nanotube
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(mx, my, ex, ey);
            ctx.strokeStyle = `rgba(${bridgeRgb}, ${0.14 * strength * intensity})`;
            ctx.lineWidth = 4.2;
            ctx.stroke();

            // Crisp actin-core tunneling nanotube filament
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(mx, my, ex, ey);
            ctx.strokeStyle = `rgba(${bridgeRgb}, ${0.38 * strength * intensity})`;
            ctx.lineWidth = 1.15;
            ctx.stroke();

            // Two bidirectional cargo packets (mitochondrial/mRNA/exosome transfer) traveling along the bridge!
            for (let p = 0; p < 2; p++) {
              const rawU = (t * 0.24 + p * 0.5 + (i + j) * 0.17) % 1;
              const u = p === 0 ? rawU : 1 - rawU;
              const inv = 1 - u;
              const bx = inv * inv * sx + 2 * inv * u * mx + u * u * ex;
              const by = inv * inv * sy + 2 * inv * u * my + u * u * ey;

              ctx.beginPath();
              ctx.arc(bx, by, 4.6, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${cargoRgb}, ${0.22 * strength * intensity})`;
              ctx.fill();

              ctx.beginPath();
              ctx.arc(bx, by, 2.0, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${cargoRgb}, ${0.82 * strength * intensity})`;
              ctx.fill();
            }
          }
        }
      }
    };

    let simTime = 2.4;

    const draw3DCell = (
      cell: CancerCell,
      cx: number,
      cy: number,
      allCoords: Array<{ cx: number; cy: number }>,
      isDark: boolean,
      t: number,
      animate: boolean,
    ) => {
      const primaryRgb =
        cell.hueVariant === 'cyan'
          ? isDark
            ? '6, 182, 212'
            : '8, 145, 178'
          : isDark
            ? '16, 185, 129'
            : '5, 150, 105';
      const secondaryRgb = isDark ? '34, 211, 238' : '14, 116, 144';
      const nucleusRgb = isDark ? '59, 130, 246' : '37, 99, 235';
      const mitoRgb = isDark ? '245, 158, 11' : '217, 119, 6'; // Bioluminescent warm amber-gold mitochondria
      const lysoRgb = isDark ? '167, 139, 250' : '124, 58, 237'; // Subtle violet-lavender lysosomes
      const intensity = (isDark ? 1 : 0.76) * (0.76 + cell.depth * 0.24);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(cell.rotation);

      // Build smooth undulating plasma membrane polygon
      const steps = 64;
      const ptsX = new Float32Array(steps);
      const ptsY = new Float32Array(steps);
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const r = cellRadiusAt(cell, a, t);
        ptsX[i] = Math.cos(a) * r;
        ptsY[i] = Math.sin(a) * r;
      }

      const traceMembrane = () => {
        ctx.beginPath();
        ctx.moveTo(ptsX[0], ptsY[0]);
        for (let i = 1; i <= steps; i++) {
          const prev = (i - 1) % steps;
          const curr = i % steps;
          const mx = (ptsX[prev] + ptsX[curr]) * 0.5;
          const my = (ptsY[prev] + ptsY[curr]) * 0.5;
          ctx.quadraticCurveTo(ptsX[prev], ptsY[prev], mx, my);
        }
        ctx.closePath();
      };

      // 1. 3D Volumetric Ambient Depth Halo & Beneath-Cell Drop Shadow
      const outerHalo = ctx.createRadialGradient(
        0,
        0,
        cell.baseRadius * 0.2,
        0,
        0,
        cell.baseRadius * 1.42,
      );
      outerHalo.addColorStop(0, `rgba(${primaryRgb}, ${0.09 * intensity})`);
      outerHalo.addColorStop(0.62, `rgba(${primaryRgb}, ${0.04 * intensity})`);
      outerHalo.addColorStop(1, `rgba(${primaryRgb}, 0)`);
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(0, 0, cell.baseRadius * 1.42, 0, Math.PI * 2);
      ctx.fill();

      // 2. 3D Glassy Translucent Cytoplasmic Dome Fill (Off-center 3D light source + Fresnel rim)
      traceMembrane();
      const domeGrad = ctx.createRadialGradient(
        -cell.baseRadius * 0.34,
        -cell.baseRadius * 0.34,
        cell.baseRadius * 0.08,
        0,
        0,
        cell.baseRadius * 1.15,
      );
      if (isDark) {
        domeGrad.addColorStop(0, `rgba(255, 255, 255, ${0.085 * intensity})`);
        domeGrad.addColorStop(0.26, `rgba(${secondaryRgb}, ${0.095 * intensity})`);
        domeGrad.addColorStop(0.68, `rgba(10, 16, 24, ${0.42 * intensity})`);
        domeGrad.addColorStop(0.91, `rgba(${primaryRgb}, ${0.22 * intensity})`);
        domeGrad.addColorStop(1, `rgba(${primaryRgb}, ${0.34 * intensity})`);
      } else {
        domeGrad.addColorStop(0, `rgba(255, 255, 255, ${0.42 * intensity})`);
        domeGrad.addColorStop(0.45, `rgba(${primaryRgb}, ${0.07 * intensity})`);
        domeGrad.addColorStop(0.88, `rgba(${primaryRgb}, ${0.18 * intensity})`);
        domeGrad.addColorStop(1, `rgba(${primaryRgb}, ${0.26 * intensity})`);
      }
      ctx.fillStyle = domeGrad;
      ctx.fill();

      // Clip internal organelles neatly inside the 3D plasma membrane
      ctx.save();
      traceMembrane();
      ctx.clip();

      const nx = cell.baseRadius * cell.nucleusOffsetX;
      const ny = cell.baseRadius * cell.nucleusOffsetY;
      const nr = cell.baseRadius * cell.nucleusScale;

      // 3. Microtubule Cytoskeleton Highways radiating from perinuclear centrosome
      const centroX = nx + Math.cos(cell.golgiAngle - 0.5) * (nr + 8);
      const centroY = ny + Math.sin(cell.golgiAngle - 0.5) * (nr + 8);
      ctx.strokeStyle = `rgba(${primaryRgb}, ${0.1 * intensity})`;
      ctx.lineWidth = 0.75;
      for (let mt = 0; mt < 10; mt++) {
        const a = (mt / 10) * Math.PI * 2 + cell.phase * 0.3;
        const ctrlA = a + Math.sin(t * 0.5 + mt) * 0.18;
        ctx.beginPath();
        ctx.moveTo(centroX, centroY);
        ctx.quadraticCurveTo(
          Math.cos(ctrlA) * cell.baseRadius * 0.52,
          Math.sin(ctrlA) * cell.baseRadius * 0.52,
          Math.cos(a) * cell.baseRadius * 1.05,
          Math.sin(a) * cell.baseRadius * 1.05,
        );
        ctx.stroke();
      }
      // Centrosome centriole pair (tiny twin glowing barrels)
      ctx.fillStyle = `rgba(${secondaryRgb}, ${0.65 * intensity})`;
      ctx.fillRect(centroX - 2.5, centroY - 1, 4.5, 1.8);
      ctx.fillRect(centroX - 1, centroY - 3, 1.8, 4.5);

      // 4. ORGANELLE: Rough Endoplasmic Reticulum (Stacked Cisternae studded with Ribosomes)
      for (let er = 0; er < 3; er++) {
        const erR = nr + 8 + er * 7.5;
        const arcStart = cell.erAngle - 0.78 + er * 0.06;
        const arcEnd = cell.erAngle + 0.78 - er * 0.06;
        ctx.beginPath();
        ctx.arc(nx, ny, erR, arcStart, arcEnd);
        ctx.strokeStyle = `rgba(${primaryRgb}, ${(0.34 - er * 0.05) * intensity})`;
        ctx.lineWidth = 3.2 - er * 0.4;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Ribosome dots studded along the Rough ER membrane
        for (let rb = 0; rb <= 7; rb++) {
          const ra = arcStart + (rb / 7) * (arcEnd - arcStart);
          ctx.beginPath();
          ctx.arc(nx + Math.cos(ra) * (erR + 2.2), ny + Math.sin(ra) * (erR + 2.2), 1.15, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${secondaryRgb}, ${0.62 * intensity})`;
          ctx.fill();
        }
      }

      // 5. ORGANELLE: Golgi Apparatus (Curved cis-to-trans Cisternae Ribbon Stack + Budding Vesicles)
      const golgiR = cell.baseRadius * 0.53;
      const gx = nx + Math.cos(cell.golgiAngle) * golgiR;
      const gy = ny + Math.sin(cell.golgiAngle) * golgiR;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(cell.golgiAngle + Math.PI / 2);
      for (let gStack = 0; gStack < 4; gStack++) {
        const yOff = (gStack - 1.5) * 4.4;
        const span = 15 + Math.sin((gStack / 3) * Math.PI) * 5;
        const curve = 5.5 + gStack * 1.2;
        ctx.beginPath();
        ctx.moveTo(-span, yOff + curve * 0.4);
        ctx.quadraticCurveTo(0, yOff - curve, span, yOff + curve * 0.4);
        ctx.strokeStyle = `rgba(${secondaryRgb}, ${(0.48 + gStack * 0.06) * intensity})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Swollen trans-Golgi secretory buds at ends of cisternae
        if (gStack >= 2) {
          const budPulse = 1.6 + 0.5 * Math.sin(t * 2.8 + gStack + cell.phase);
          ctx.beginPath();
          ctx.arc(-span, yOff + curve * 0.4, budPulse, 0, Math.PI * 2);
          ctx.arc(span, yOff + curve * 0.4, budPulse, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${secondaryRgb}, ${0.68 * intensity})`;
          ctx.fill();
        }
      }
      ctx.restore();

      // 6. ORGANELLE: Mitochondria (3D Double-Membrane Bean Organelles with Folded Cristae + ATP Sparks!)
      for (let m = 0; m < cell.mitochondria.length; m++) {
        const mito = cell.mitochondria[m];
        const ma = mito.orbitAngle + Math.sin(t * 0.35 + mito.pulsePhase) * 0.08;
        const mx = Math.cos(ma) * (cell.baseRadius * mito.orbitDistFrac);
        const my = Math.sin(ma) * (cell.baseRadius * mito.orbitDistFrac);
        const pulse = 0.72 + 0.28 * Math.sin(t * 2.6 + mito.pulsePhase);

        // Emit subtle ATP energy sparks toward active translation/Golgi machinery
        if (animate && Math.sin(t * 2.6 + mito.pulsePhase) > 0.96 && cell.atpSparks.length < 8) {
          const toCenterA = Math.atan2(ny - my, nx - mx) + (Math.sin(t * 9 + m) * 0.6);
          cell.atpSparks.push({
            x: mx,
            y: my,
            vx: Math.cos(toCenterA) * 0.52,
            vy: Math.sin(toCenterA) * 0.52,
            life: 1.0,
          });
        }

        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(mito.selfAngle + Math.sin(t * 0.4 + m) * 0.12);

        const rx = mito.length * 0.5;
        const ry = mito.width * 0.5;

        // 3D cylindrical shaded outer mitochondrial membrane
        const mGrad = ctx.createRadialGradient(-rx * 0.25, -ry * 0.35, 1, 0, 0, rx * 1.1);
        mGrad.addColorStop(0, `rgba(254, 243, 199, ${0.38 * pulse * intensity})`);
        mGrad.addColorStop(0.5, `rgba(${mitoRgb}, ${0.26 * pulse * intensity})`);
        mGrad.addColorStop(1, `rgba(${mitoRgb}, ${0.08 * intensity})`);

        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = mGrad;
        ctx.fill();
        ctx.strokeStyle = `rgba(${mitoRgb}, ${0.58 * pulse * intensity})`;
        ctx.lineWidth = 1.15;
        ctx.stroke();

        // Folded inner mitochondrial cristae zig-zag (ATP synthase sites)
        ctx.beginPath();
        const folds = 6;
        for (let f = 0; f <= folds; f++) {
          const fx = -rx * 0.72 + (f / folds) * (rx * 1.44);
          const fy = (f % 2 === 0 ? -1 : 1) * ry * 0.56;
          if (f === 0) ctx.moveTo(fx, 0);
          else ctx.lineTo(fx, fy);
        }
        ctx.strokeStyle = `rgba(${mitoRgb}, ${0.65 * pulse * intensity})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();

        ctx.restore();
      }

      // Draw ATP bioenergetic sparks flowing from mitochondria
      for (let s = cell.atpSparks.length - 1; s >= 0; s--) {
        const sp = cell.atpSparks[s];
        if (animate) {
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life -= 0.018;
        }
        if (sp.life <= 0) {
          cell.atpSparks.splice(s, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 1.7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${mitoRgb}, ${sp.life * 0.85 * intensity})`;
        ctx.fill();
      }

      // 7. ORGANELLE: Lysosomes / Endosomes (3D Spherical Enzymatic Vesicles)
      for (let l = 0; l < cell.lysosomes.length; l++) {
        const ly = cell.lysosomes[l];
        if (animate) {
          ly.angle += ly.orbitSpeed;
        }
        const lx = Math.cos(ly.angle) * (cell.baseRadius * ly.distFrac);
        const lyY = Math.sin(ly.angle) * (cell.baseRadius * ly.distFrac);
        const lGrad = ctx.createRadialGradient(
          lx - ly.radius * 0.3,
          lyY - ly.radius * 0.3,
          0.6,
          lx,
          lyY,
          ly.radius,
        );
        lGrad.addColorStop(0, `rgba(255, 255, 255, ${0.45 * intensity})`);
        lGrad.addColorStop(0.5, `rgba(${lysoRgb}, ${0.38 * intensity})`);
        lGrad.addColorStop(1, `rgba(${lysoRgb}, ${0.14 * intensity})`);
        ctx.beginPath();
        ctx.arc(lx, lyY, ly.radius, 0, Math.PI * 2);
        ctx.fillStyle = lGrad;
        ctx.fill();
        ctx.strokeStyle = `rgba(${lysoRgb}, ${0.52 * intensity})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // 8. ORGANELLE: 3D Spherical Pleomorphic Nucleus with Nuclear Pores & Chromatin
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const r =
          nr * (1 + Math.sin(a * 2 + cell.phase + t * 0.45) * 0.09 + Math.cos(a * 3 - t * 0.35) * 0.05);
        const px = nx + Math.cos(a) * r;
        const py = ny + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      // True 3D spherical nucleus lighting (specular top-left highlight + deep chromatin volume)
      const nucGrad = ctx.createRadialGradient(
        nx - nr * 0.35,
        ny - nr * 0.35,
        nr * 0.08,
        nx,
        ny,
        nr * 1.08,
      );
      nucGrad.addColorStop(0, `rgba(191, 219, 254, ${0.52 * intensity})`);
      nucGrad.addColorStop(0.38, `rgba(${nucleusRgb}, ${0.32 * intensity})`);
      nucGrad.addColorStop(0.82, `rgba(30, 58, 138, ${0.28 * intensity})`);
      nucGrad.addColorStop(1, `rgba(${secondaryRgb}, ${0.34 * intensity})`);
      ctx.fillStyle = nucGrad;
      ctx.fill();
      ctx.strokeStyle = `rgba(${secondaryRgb}, ${0.52 * intensity})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Glowing 3D Nucleolus inside nucleus (rRNA synthesis hub)
      const nox = nx + nr * 0.18;
      const noy = ny + nr * 0.14;
      const noR = nr * 0.28;
      const noGrad = ctx.createRadialGradient(nox - 2, noy - 2, 0.5, nox, noy, noR);
      noGrad.addColorStop(0, `rgba(224, 242, 254, ${0.72 * intensity})`);
      noGrad.addColorStop(0.6, `rgba(${nucleusRgb}, ${0.46 * intensity})`);
      noGrad.addColorStop(1, `rgba(${nucleusRgb}, 0)`);
      ctx.fillStyle = noGrad;
      ctx.beginPath();
      ctx.arc(nox, noy, noR, 0, Math.PI * 2);
      ctx.fill();

      // Nuclear pore complexes studded around nuclear envelope
      for (let np = 0; np < 10; np++) {
        const a = (np / 10) * Math.PI * 2 + cell.phase;
        const pr = nr * (1 + Math.sin(a * 2 + cell.phase + t * 0.45) * 0.09);
        ctx.beginPath();
        ctx.arc(nx + Math.cos(a) * pr, ny + Math.sin(a) * pr, 1.35, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(186, 230, 253, ${0.65 * intensity})`;
        ctx.fill();
      }

      // 9. ACTIVE mRNA TRANSLATION: mRNA Strands + 60S/40S Ribosomes + Elongating Polypeptide Chains
      for (let m = 0; m < cell.mrnaTracks.length; m++) {
        const track = cell.mrnaTracks[m];
        if (animate) {
          track.riboPhase = (track.riboPhase + track.riboSpeed) % 1;
        }
        const dirX = Math.cos(track.angle);
        const dirY = Math.sin(track.angle);
        const perpX = -dirY;
        const perpY = dirX;
        const startR = nr + 2;
        const endR = cell.baseRadius * 0.78;
        const span = endR - startR;
        const spRgb = getSpeciesRgb(track.species, isDark);

        ctx.beginPath();
        const segs = 16;
        for (let s = 0; s <= segs; s++) {
          const u = s / segs;
          const d = startR + u * span;
          const wv = Math.sin(u * Math.PI * 4 - t * 2.4 + m) * track.waveAmp;
          const px = nx + dirX * d + perpX * wv;
          const py = ny + dirY * d + perpY * wv;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(167, 243, 208, ${0.52 * intensity})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Two polysome ribosomes moving 5' -> 3' elongating folding polypeptide chains
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          const u = (track.riboPhase + rIdx * 0.48) % 1;
          const d = startR + u * span;
          const wv = Math.sin(u * Math.PI * 4 - t * 2.4 + m) * track.waveAmp;
          const rx = nx + dirX * d + perpX * wv;
          const ry = ny + dirY * d + perpY * wv;

          // 60S + 40S subunits
          ctx.beginPath();
          ctx.arc(rx + perpX * 2.1, ry + perpY * 2.1, 3.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${primaryRgb}, ${0.78 * intensity})`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(rx - perpX * 1.9, ry - perpY * 1.9, 2.0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${secondaryRgb}, ${0.8 * intensity})`;
          ctx.fill();

          // Coiling nascent protein chain
          const beads = Math.max(2, Math.floor(2 + u * 6));
          ctx.beginPath();
          for (let b = 0; b < beads; b++) {
            const bt = (b + 1) / beads;
            const ca = bt * 4.6 + t * 2.6 + rIdx;
            const bx = rx + perpX * (3.5 + bt * 11.5 * u) + Math.cos(ca) * 2.4;
            const by = ry + perpY * (3.5 + bt * 11.5 * u) + Math.sin(ca) * 2.4;
            if (b === 0) ctx.moveTo(rx + perpX * 2.4, ry + perpY * 2.4);
            ctx.lineTo(bx, by);
          }
          ctx.strokeStyle = `rgba(${spRgb}, ${0.8 * intensity})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(rx + perpX * (4 + 12 * u), ry + perpY * (4 + 12 * u), 1.8 + u * 1.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${spRgb}, ${0.88 * intensity})`;
          ctx.fill();
        }
      }

      // 10. VESICULAR TRAFFICKING (ER -> Golgi -> Plasma Membrane Exocytosis -> Paracrine Signaling!)
      const erOriginX = nx + Math.cos(cell.erAngle) * (nr + 20);
      const erOriginY = ny + Math.sin(cell.erAngle) * (nr + 20);

      for (let v = 0; v < cell.vesicles.length; v++) {
        const ves = cell.vesicles[v];
        if (animate) {
          ves.progress += ves.speed;
          if (ves.progress >= 1) {
            if (ves.stage === 'er-to-golgi') {
              ves.stage = 'golgi-to-membrane';
              ves.progress = 0;
              ves.targetAngle = cell.golgiAngle + (Math.sin(t + v * 2) * 0.55);
            } else {
              // Exocytosis at plasma membrane -> secrete protein toward nearest neighboring cell!
              ves.stage = 'er-to-golgi';
              ves.progress = 0;
              const releaseAngle = ves.targetAngle;
              cell.membraneSignals.push({ angle: releaseAngle, life: 1.0, kind: 'exo' });

              const worldAngle = releaseAngle + cell.rotation;
              const rEdge = cellRadiusAt(cell, releaseAngle, t) + 7;
              const wx = cx + Math.cos(worldAngle) * rEdge;
              const wy = cy + Math.sin(worldAngle) * rEdge;

              // Aim secreted signaling protein loosely toward nearest neighboring cancer cell
              let aimAngle = worldAngle;
              let bestDist = Infinity;
              for (let other = 0; other < cells.length; other++) {
                if (cells[other].id === cell.id) continue;
                const oc = allCoords[other];
                const d = Math.hypot(oc.cx - wx, oc.cy - wy);
                if (d < bestDist) {
                  bestDist = d;
                  aimAngle = Math.atan2(oc.cy - wy, oc.cx - wx) + (Math.sin(t * 3 + v) * 0.28);
                }
              }

              const spawned: SecretedProtein = {
                x: wx,
                y: wy + scrollOffset * 0.03,
                vx: Math.cos(aimAngle) * 0.44,
                vy: Math.sin(aimAngle) * 0.44,
                rotation: aimAngle,
                rotSpeed: (v % 2 === 0 ? 1 : -1) * 0.014,
                scale: 0.94 + (v % 2) * 0.15,
                species: ves.species,
                sourceCellId: cell.id,
                life: 0,
                maxLife: 420,
                phase: t + v,
              };
              if (secretedProteins.length < maxProteins + 10) {
                secretedProteins.push(spawned);
              } else {
                secretedProteins[(cell.id * 3 + v) % secretedProteins.length] = spawned;
              }
            }
          }
        }

        let vx = 0;
        let vy = 0;
        const u = ves.progress;
        if (ves.stage === 'er-to-golgi') {
          const midX = (erOriginX + gx) * 0.5 + Math.cos(ves.wobblePhase) * 14;
          const midY = (erOriginY + gy) * 0.5 + Math.sin(ves.wobblePhase) * 14;
          const inv = 1 - u;
          vx = inv * inv * erOriginX + 2 * inv * u * midX + u * u * gx;
          vy = inv * inv * erOriginY + 2 * inv * u * midY + u * u * gy;
        } else {
          const rEdge = cellRadiusAt(cell, ves.targetAngle, t);
          const ex = Math.cos(ves.targetAngle) * rEdge;
          const ey = Math.sin(ves.targetAngle) * rEdge;
          const wob = Math.sin(u * Math.PI * 2 + ves.wobblePhase) * 5;
          vx = gx + (ex - gx) * u - Math.sin(ves.targetAngle) * wob;
          vy = gy + (ey - gy) * u + Math.cos(ves.targetAngle) * wob;
        }

        const vRgb = getSpeciesRgb(ves.species, isDark);
        ctx.beginPath();
        ctx.arc(vx, vy, 5.0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${primaryRgb}, ${0.5 * intensity})`;
        ctx.lineWidth = 0.95;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(vx, vy, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${vRgb}, ${0.86 * intensity})`;
        ctx.fill();
      }

      // Subtle glassy 3D specular crescent reflection across top-left of cell dome
      const specGrad = ctx.createRadialGradient(
        -cell.baseRadius * 0.42,
        -cell.baseRadius * 0.42,
        2,
        -cell.baseRadius * 0.38,
        -cell.baseRadius * 0.38,
        cell.baseRadius * 0.52,
      );
      specGrad.addColorStop(0, `rgba(255, 255, 255, ${(isDark ? 0.13 : 0.28) * intensity})`);
      specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = specGrad;
      ctx.beginPath();
      ctx.arc(-cell.baseRadius * 0.38, -cell.baseRadius * 0.38, cell.baseRadius * 0.52, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore(); // end interior membrane clip

      // 11. Crisp 3D Bioluminescent Phospholipid Bilayer Rim (Double Fresnel stroke)
      traceMembrane();
      ctx.strokeStyle = `rgba(${primaryRgb}, ${0.42 * intensity})`;
      ctx.lineWidth = 1.65;
      ctx.stroke();

      // Exocytosis & Paracrine Receptor-Binding Signal Waves on Plasma Membrane
      for (let s = cell.membraneSignals.length - 1; s >= 0; s--) {
        const sig = cell.membraneSignals[s];
        if (animate) sig.life -= 0.02;
        if (sig.life <= 0) {
          cell.membraneSignals.splice(s, 1);
          continue;
        }
        const rEdge = cellRadiusAt(cell, sig.angle, t);
        const fx = Math.cos(sig.angle) * rEdge;
        const fy = Math.sin(sig.angle) * rEdge;
        const rippleR = 5 + (1 - sig.life) * 20;
        const sRgb = sig.kind === 'receptor' ? secondaryRgb : primaryRgb;

        ctx.beginPath();
        ctx.arc(fx, fy, rippleR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${sRgb}, ${sig.life * 0.65 * intensity})`;
        ctx.lineWidth = sig.kind === 'receptor' ? 1.5 : 1.1;
        ctx.stroke();

        // Intracellular signal transduction pulse traveling inward from bound receptor toward nucleus
        if (sig.kind === 'receptor') {
          const u = 1 - sig.life;
          const ix = fx + (nx - fx) * u;
          const iy = fy + (ny - fy) * u;
          ctx.beginPath();
          ctx.arc(ix, iy, 2.8 * sig.life + 1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${secondaryRgb}, ${sig.life * 0.85 * intensity})`;
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      const isDark = theme === 'dark';

      if (animate) {
        simTime += 0.013;
      }

      // Compute current screen coordinates & soft elastic cell-cell spacing forces
      const screenCoords = cells.map((c) => ({ cx: c.x, cy: getCellScreenY(c) }));

      if (animate) {
        for (let i = 0; i < cells.length; i++) {
          const a = cells[i];
          a.x += a.vx;
          a.y += a.vy;
          a.rotation += a.rotSpeed;

          // Soft tissue-culture contact repulsion so interacting cells never crush through each other
          for (let j = i + 1; j < cells.length; j++) {
            const b = cells[j];
            const dx = screenCoords[j].cx - screenCoords[i].cx;
            const dy = screenCoords[j].cy - screenCoords[i].cy;
            const dist = Math.hypot(dx, dy);
            const minSep = a.baseRadius + b.baseRadius + 28;
            if (dist > 1 && dist < minSep) {
              const push = ((minSep - dist) / minSep) * 0.14;
              const ux = dx / dist;
              const uy = dy / dist;
              a.x -= ux * push;
              a.y -= uy * push;
              b.x += ux * push;
              b.y += uy * push;
            }
          }

          // Gentle pointer deflection
          if (pointerX > 0) {
            const dx = screenCoords[i].cx - pointerX;
            const dy = screenCoords[i].cy - pointerY;
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < 210) {
              const force = (1 - dist / 210) * 0.11;
              a.x += (dx / dist) * force;
              a.y += (dy / dist) * force;
            }
          }

          if (a.x < -200) a.x = width + 200;
          if (a.x > width + 200) a.x = -200;
          if (a.y < -200) a.y = height + 200;
          if (a.y > height + 200) a.y = -200;
        }
      }

      const updatedCoords = cells.map((c) => ({ cx: c.x, cy: getCellScreenY(c) }));

      // 1. Intercellular Tunneling Nanotubes connecting neighboring cells
      drawIntercellularBridges(updatedCoords, isDark, simTime);

      // 2. 3D Volumetric Fluorescent Cancer Cells with Active Organelles
      for (let i = 0; i < cells.length; i++) {
        draw3DCell(
          cells[i],
          updatedCoords[i].cx,
          updatedCoords[i].cy,
          updatedCoords,
          isDark,
          simTime,
          animate,
        );
      }

      // 3. Secreted Extracellular Proteins binding target cell receptors (Paracrine Signaling!)
      for (let i = secretedProteins.length - 1; i >= 0; i--) {
        const p = secretedProteins[i];
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.996;
          p.vy *= 0.996;
          p.vx += Math.cos(simTime * 0.7 + p.phase) * 0.0022;
          p.vy += Math.sin(simTime * 0.65 + p.phase) * 0.0022;
          p.rotation += p.rotSpeed;
          p.life += 1;
          if (p.life > p.maxLife) p.life = 0;
          if (p.x < -30) p.x = width + 30;
          if (p.x > width + 30) p.x = -30;
          if (p.y < -30) p.y = height + 30;
          if (p.y > height + 30) p.y = -30;
        }

        const py = (((p.y - scrollOffset * 0.03) % height) + height) % height;

        // Detect paracrine ligand binding onto another cell's membrane receptor!
        if (animate && p.life > 28) {
          let bound = false;
          for (let cIdx = 0; cIdx < cells.length; cIdx++) {
            const target = cells[cIdx];
            if (target.id === p.sourceCellId) continue;
            const tc = updatedCoords[cIdx];
            const dist = Math.hypot(p.x - tc.cx, py - tc.cy);
            if (dist < target.baseRadius * 1.04) {
              const hitAngle = Math.atan2(py - tc.cy, p.x - tc.cx) - target.rotation;
              if (target.membraneSignals.length < 5) {
                target.membraneSignals.push({ angle: hitAngle, life: 1.0, kind: 'receptor' });
              }
              // Reset protein gracefully
              p.x = (p.x + width * 0.43) % width;
              p.y = (p.y + height * 0.37) % height;
              p.sourceCellId = -1;
              p.life = 0;
              bound = true;
              break;
            }
          }
          if (bound) continue;
        }

        const fadeIn = Math.min(1, p.life / 30);
        const fadeOut = Math.min(1, (p.maxLife - p.life) / 50);
        const alpha = (isDark ? 0.56 : 0.44) * Math.max(0.16, Math.min(fadeIn, fadeOut));
        drawFoldedProtein(p.x, py, p.species, p.scale, p.rotation, alpha, isDark);
      }
    };

    const onScroll = () => {
      scrollOffset = window.scrollY;
      if (!motionEnabled) {
        drawFrame(false);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };

    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    if (!motionEnabled) {
      drawFrame(false);
    } else {
      const tick = () => {
        drawFrame(true);
        animId = window.requestAnimationFrame(tick);
      };
      animId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [motionEnabled, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-92"
    />
  );
}
