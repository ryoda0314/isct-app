/**
 * Interactive 2D Radar Minimap
 * Displays campus boundary, real building footprints, Tokyu rail corridor,
 * active A* route, and live camera frustum cone. Click anywhere to fly there.
 */
import * as THREE from 'three';
import { AREA_COLORS } from '../engine/buildings.js';

export class RadarMinimap {
  constructor(canvas, campusData, terrain, onJumpToXZ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.campusData = campusData;
    this.terrain = terrain;
    this.onJumpToXZ = onJumpToXZ;

    this.w = canvas.width;
    this.h = canvas.height;
    this.pad = 10;
    this.bounds = { minX: -520, maxX: 430, minZ: -460, maxZ: 470 };

    // Pre-render static map base to an offscreen canvas for 60fps overlay
    this.baseCanvas = document.createElement('canvas');
    this.baseCanvas.width = this.w;
    this.baseCanvas.height = this.h;
    this.renderStaticBase();

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * this.w;
      const py = ((e.clientY - rect.top) / rect.height) * this.h;
      const [wx, wz] = this.toWorld(px, py);
      this.onJumpToXZ?.(wx, wz);
    });
  }

  toCanvas(x, z) {
    const u = (x - this.bounds.minX) / (this.bounds.maxX - this.bounds.minX);
    const v = (z - this.bounds.minZ) / (this.bounds.maxZ - this.bounds.minZ);
    return [
      this.pad + u * (this.w - this.pad * 2),
      this.pad + v * (this.h - this.pad * 2),
    ];
  }

  toWorld(px, py) {
    const u = (px - this.pad) / (this.w - this.pad * 2);
    const v = (py - this.pad) / (this.h - this.pad * 2);
    return [
      this.bounds.minX + u * (this.bounds.maxX - this.bounds.minX),
      this.bounds.minZ + v * (this.bounds.maxZ - this.bounds.minZ),
    ];
  }

  renderStaticBase() {
    const ctx = this.baseCanvas.getContext('2d');
    ctx.fillStyle = '#070f1d';
    ctx.fillRect(0, 0, this.w, this.h);

    // Subtle radar grid lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 25; x < this.w; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.h); ctx.stroke();
    }
    for (let y = 25; y < this.h; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.w, y); ctx.stroke();
    }

    // University boundary fills
    for (const ring of this.campusData.uniBoundary) {
      ctx.beginPath();
      ring.forEach(([x, z], i) => {
        const [px, py] = this.toCanvas(x, z);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.36)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Railway lines
    for (const r of this.campusData.rails) {
      ctx.beginPath();
      r.pts.forEach(([x, z], i) => {
        const [px, py] = this.toCanvas(x, z);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = r.line === 'oimachi' ? 'rgba(249, 115, 22, 0.65)' : 'rgba(96, 165, 250, 0.5)';
      ctx.lineWidth = r.tunnel ? 1.0 : 1.7;
      ctx.setLineDash(r.tunnel ? [3, 3] : []);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Campus buildings colored by district
    for (const b of this.campusData.buildings) {
      ctx.beginPath();
      b.polygon.forEach(([x, z], i) => {
        const [px, py] = this.toCanvas(x, z);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = b.heroType ? (AREA_COLORS[b.area] || '#38bdf8') : 'rgba(148, 163, 184, 0.55)';
      ctx.fill();
    }
  }

  update(camera, selectedId, currentRoute) {
    const ctx = this.ctx;
    ctx.drawImage(this.baseCanvas, 0, 0);

    // Highlight active A* route
    if (currentRoute?.samples?.length) {
      ctx.beginPath();
      currentRoute.samples.forEach((s, i) => {
        const [px, py] = this.toCanvas(s.x, s.z);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = currentRoute.profile === 'accessible' ? '#34d399' : '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Highlight selected building pulse dot
    if (selectedId) {
      const b = this.campusData.buildings.find((x) => x.id === selectedId);
      if (b) {
        const [bx, by] = this.toCanvas(b.cx, b.cz);
        ctx.beginPath();
        ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(244, 114, 182, 0.9)';
        ctx.fill();
      }
    }

    // Draw camera frustum wedge
    const [cx, cy] = this.toCanvas(camera.position.x, camera.position.z);
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const ang = Math.atan2(dir.z, dir.x);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, 32);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 32, -0.52, 0.52);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 3.3, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
}
