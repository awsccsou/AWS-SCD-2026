import defaultContent from './site-content.json';

export const CONTENT_STORAGE_KEY = 'aws_scd_2026_content_v1';
const CONTENT_EVENT = 'scd-content-updated';

export const SECTION_KEYS = ['tracks', 'schedule', 'speakers', 'sponsors', 'community'];

export const SECTION_META = {
  tracks: {
    key: 'tracks',
    label: 'Technical Tracks',
    singular: 'Track',
    mainTitle: 'Technical tracks',
    description: 'Manage the interactive Technical Tracks tabs and focus areas shown on the site.',
  },
  schedule: {
    key: 'schedule',
    label: 'Event Schedule',
    singular: 'Session',
    mainTitle: 'Event schedule',
    description: 'Manage Morning and Afternoon sessions shown in the Event Schedule section.',
  },
  speakers: {
    key: 'speakers',
    label: 'Speakers',
    singular: 'Speaker',
    mainTitle: 'Speakers',
    description: 'Manage keynote and track speakers shown in the Speakers section.',
  },
  sponsors: {
    key: 'sponsors',
    label: 'Sponsors',
    singular: 'Sponsor',
    mainTitle: 'Sponsors',
    description: 'Manage event sponsors and their sponsorship tiers.',
  },
  community: {
    key: 'community',
    label: 'Community Partners',
    singular: 'Community Partner',
    mainTitle: 'Community partners',
    description: 'Manage AWS user groups, student clubs, and partner communities.',
  },
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(defaultContent));
}

export function normalizeSiteContent(raw) {
  const base = cloneDefaults();
  if (!raw || typeof raw !== 'object') return base;

  const normalized = {
    version: typeof raw.version === 'number' ? raw.version : 1,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
  };

  for (const key of SECTION_KEYS) {
    const incoming = raw[key];
    const items = Array.isArray(incoming?.items)
      ? incoming.items
          .filter((item) => item && typeof item === 'object')
          .map((item, idx) => ({
            ...item,
            id: typeof item.id === 'string' && item.id.trim() ? item.id : `${key}-${Date.now()}-${idx}`,
            published: item.published !== false,
          }))
      : base[key].items;

    normalized[key] = {
      revealed: Boolean(incoming?.revealed),
      items,
    };
  }

  return normalized;
}

export function loadSiteContent() {
  try {
    const saved = window.localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!saved) return cloneDefaults();
    return normalizeSiteContent(JSON.parse(saved));
  } catch {
    return cloneDefaults();
  }
}

export function saveSiteContent(content) {
  const next = normalizeSiteContent({
    ...content,
    updatedAt: new Date().toISOString(),
  });
  window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(CONTENT_EVENT, { detail: next }));
  return next;
}

export function resetSiteContent() {
  window.localStorage.removeItem(CONTENT_STORAGE_KEY);
  const fresh = cloneDefaults();
  window.dispatchEvent(new CustomEvent(CONTENT_EVENT, { detail: fresh }));
  return fresh;
}

export function subscribeSiteContent(onChange) {
  const handleCustom = (event) => {
    onChange(event.detail ? normalizeSiteContent(event.detail) : loadSiteContent());
  };
  const handleStorage = (event) => {
    if (event.key === CONTENT_STORAGE_KEY || event.key === null) {
      onChange(loadSiteContent());
    }
  };
  window.addEventListener(CONTENT_EVENT, handleCustom);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(CONTENT_EVENT, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}

export function getPublishedItems(sectionData) {
  if (!sectionData?.revealed || !Array.isArray(sectionData.items)) return [];
  return sectionData.items.filter((item) => item.published !== false);
}

export function exportSiteContentJson(content) {
  const payload = normalizeSiteContent(content);
  const blob = new Blob([JSON.stringify(payload, null, 2) + '\n'], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'site-content.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function generateItemId(prefix) {
  if (window.crypto?.randomUUID) {
    return `${prefix}-${window.crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function compressImageFile(file, maxDimension = 640) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = objectUrl;
    await img.decode();

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to process image.');
    ctx.drawImage(img, 0, 0, width, height);

    const preferPng = file.type === 'image/png' || file.type === 'image/svg+xml';
    const dataUrl = canvas.toDataURL(preferPng ? 'image/png' : 'image/jpeg', 0.84);
    if (dataUrl.length > 350000) {
      return canvas.toDataURL('image/jpeg', 0.72);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
