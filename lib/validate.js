const ICONS = new Set(['telegram', 'instagram', 'link', 'book']);

function text(value, label, maxLength) {
  if (typeof value !== 'string') throw new Error(`${label} matn bo‘lishi kerak.`);
  const result = value.trim();
  if (!result || result.length > maxLength || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(result)) {
    throw new Error(`${label} qiymatini tekshiring.`);
  }
  return result;
}

function url(value, label, optional = false) {
  if (optional && value === '') return '';
  let parsed;
  try { parsed = new URL(text(value, label, 1500)); }
  catch { throw new Error(`${label} to‘liq http yoki https havola bo‘lishi kerak.`); }
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error(`${label} havolasi noto‘g‘ri.`);
  return parsed.href;
}

function color(value, label) {
  if (typeof value !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value)) throw new Error(`${label} rangini tekshiring.`);
  return value;
}

export function validateSite(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Sayt ma’lumotlari noto‘g‘ri.');
  if (!Array.isArray(input.links) || input.links.length > 12) throw new Error('Eng ko‘pi bilan 12 ta havola bo‘lishi mumkin.');
  if (!input.course || typeof input.course !== 'object' || !Array.isArray(input.course.items) || input.course.items.length > 12) {
    throw new Error('Kurs ro‘yxatini tekshiring.');
  }
  if (!input.theme || typeof input.theme !== 'object') throw new Error('Rang sozlamalari topilmadi.');

  const links = input.links.map((item, index) => {
    const label = `Havola ${index + 1}`;
    if (!item || !ICONS.has(item.icon)) throw new Error(`${label} ikonkasini tanlang.`);
    return {
      id: text(item.id, `${label} ID`, 80),
      enabled: Boolean(item.enabled),
      icon: item.icon,
      title: text(item.title, `${label} nomi`, 80),
      handle: text(item.handle, `${label} izohi`, 160),
      url: url(item.url, `${label} manzili`),
      color: color(item.color, `${label}`)
    };
  });

  const items = input.course.items.map((item, index) => {
    const label = `Kurs ${index + 1}`;
    return {
      name: text(item?.name, `${label} nomi`, 80),
      description: text(item?.description, `${label} izohi`, 200),
      price: text(item?.price, `${label} narxi`, 80)
    };
  });

  const heroImage = input.heroImage === '' ? '' : url(input.heroImage, 'Profil rasmi');
  return {
    brand: text(input.brand, 'Yuqori belgi', 80),
    headline: text(input.headline, 'Sarlavha', 100),
    subtitle: text(input.subtitle, 'Taglavha', 200),
    footer: text(input.footer, 'Pastki yozuv', 120),
    heroImage,
    heroImageAlt: text(input.heroImageAlt || 'Mohinur Zafarjonovna', 'Rasm izohi', 120),
    links,
    course: {
      cardTitle: text(input.course.cardTitle, 'Kurs kartasi nomi', 80),
      cardSubtitle: text(input.course.cardSubtitle, 'Kurs kartasi izohi', 140),
      modalTitle: text(input.course.modalTitle, 'Kurslar oynasi sarlavhasi', 100),
      ctaLabel: text(input.course.ctaLabel, 'Ro‘yxatdan o‘tish tugmasi', 120),
      ctaUrl: url(input.course.ctaUrl, 'Ro‘yxatdan o‘tish havolasi'),
      items
    },
    theme: {
      accent: color(input.theme.accent, 'Asosiy'),
      accentAlt: color(input.theme.accentAlt, 'Qo‘shimcha'),
      background: color(input.theme.background, 'Fon'),
      surface: color(input.theme.surface, 'Karta foni'),
      text: color(input.theme.text, 'Matn'),
      muted: color(input.theme.muted, 'Ikkinchi matn')
    }
  };
}


const validateSiteWithoutMemories = validateSite;
validateSite = function(input) {
  const site = validateSiteWithoutMemories(input);
  const items = input.memories ?? [];
  if (!Array.isArray(items) || items.length > 24) throw new Error('Xotiralar ro‘yxatini tekshiring.');
  const memories = items.map((item, index) => {
    const label = 'Xotira ' + (index + 1);
    const title = text(item?.title, label + ' sarlavhasi', 100);
    return {
      title,
      body: text(item?.body, label + ' matni', 700),
      image: item?.image ? url(item.image, label + ' rasmi') : '',
      imageAlt: text(item?.imageAlt || title, label + ' rasm izohi', 120)
    };
  });
  return { ...site, memories };
};
