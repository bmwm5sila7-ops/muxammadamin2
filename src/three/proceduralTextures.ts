import * as THREE from 'three';
import type { Medicine } from '../data/medicines';

export function createMedicineLabelTexture(
  medicine: Medicine,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Clean paper stock background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top accent band
  ctx.fillStyle = medicine.accentHex;
  ctx.fillRect(0, 0, canvas.width, 28);

  // Hairline border
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 44, canvas.width - 40, canvas.height - 64);

  // Medical cross icon on top-right
  const cx = 910;
  const cy = 128;
  ctx.fillStyle = '#059669';
  ctx.fillRect(cx - 10, cy - 32, 20, 64);
  ctx.fillRect(cx - 32, cy - 10, 64, 20);

  // Brand header
  ctx.fillStyle = '#059669';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SHIFO APTEKA · KLINIK STANDART', 56, 98);

  // Main Medicine Name
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 64px "Outfit", sans-serif';
  ctx.fillText(medicine.name.toUpperCase(), 56, 186);

  // Dosage badge text (clean unboxed)
  ctx.fillStyle = medicine.accentHex;
  ctx.font = '600 36px "JetBrains Mono", monospace';
  ctx.fillText(`${medicine.dosage} · ${medicine.packageCount}`, 56, 246);

  // Divider line
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 282);
  ctx.lineTo(968, 282);
  ctx.stroke();

  // Active ingredient & category
  ctx.fillStyle = '#334155';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(medicine.activeIngredient.slice(0, 56), 56, 330);

  ctx.fillStyle = '#64748B';
  ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(medicine.manufacturer, 56, 372);

  // Barcode block at bottom right
  const bxStart = 720;
  const byStart = 350;
  ctx.fillStyle = '#0F172A';
  for (let i = 0; i < 38; i++) {
    const w = (i * 7 + 3) % 5 === 0 ? 5 : 2;
    ctx.fillRect(bxStart + i * 6, byStart, w, 72);
  }
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(medicine.labelCode, bxStart, byStart + 96);

  // Batch number bottom left
  ctx.fillStyle = '#64748B';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(`SERIYA: UZ-2026-${medicine.labelCode}`, 56, 446);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export function createTerrazzoFloorTexture(
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#EAECEF';
  ctx.fillRect(0, 0, 512, 512);

  // Deterministic subtle mineral stone flecks
  const flecks = ['#CBD5E1', '#D6DCE2', '#94A3B8', '#FFFFFF', '#BCC6D0'];
  for (let i = 0; i < 420; i++) {
    const x = ((i * 197 + 37) % 500) + 6;
    const y = ((i * 313 + 83) % 500) + 6;
    const r = (i % 4) + 1.2;
    ctx.fillStyle = flecks[i % flecks.length];
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Architectural tile seams
  ctx.strokeStyle = '#D5DCE2';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 9);
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.48)');
  grad.addColorStop(0.45, 'rgba(15, 23, 42, 0.22)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createCounterSignTexture(
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 1024, 256);

  // Subtle emerald hairline
  ctx.fillStyle = '#10B981';
  ctx.fillRect(48, 44, 12, 168);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 84px "Outfit", sans-serif';
  ctx.fillText('SHIFO APTEKA', 96, 134);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 32px "JetBrains Mono", monospace';
  ctx.fillText('3D FARMATSEVTIKA MARKAZI · 24/7', 98, 194);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}
