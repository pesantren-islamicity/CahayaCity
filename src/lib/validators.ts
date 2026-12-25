export const SCHEMA_LIMITS = {
  idMax: 128,
  idPattern: /^[a-zA-Z0-9_\-]+$/,
  displayNameMax: 80,
  emailMax: 160,
  phoneMax: 32,
  districtMax: 60,
  photoUrlMax: 500,
  ticketCodePattern: /^CC-[A-Z0-9]{6,12}$/,
  categoryMax: 60,
  titleMin: 3,
  titleMax: 120,
  descriptionMin: 5,
  descriptionMax: 1500,
  addressMax: 200,
  photoDataUrlMax: 200000,
  assignedUnitMax: 80,
  aiSummaryMax: 500,
  commentMax: 600,
  notifTitleMax: 100,
  notifMessageMax: 300,
  auditActionMax: 80,
  checksumMax: 64,
} as const;

export function generateTicketCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'CC-';
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Simple deterministic fallback string length 64 if subtle unavailable
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = ((h << 5) - h + text.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(16).padStart(64, '0').slice(0, 64);
}

export function clampText(input: string, max: number): string {
  return input.trim().slice(0, max);
}

export function compressImageFile(file: File, maxDim = 720, quality = 0.65): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Gagal memproses gambar.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > SCHEMA_LIMITS.photoDataUrlMax) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.42);
        }
        if (dataUrl.length > SCHEMA_LIMITS.photoDataUrlMax) {
          reject(new Error('Ukuran foto terlalu besar setelah kompresi. Gunakan foto yang lebih ringan.'));
          return;
        }
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('File foto tidak valid.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file foto.'));
    reader.readAsDataURL(file);
  });
}
