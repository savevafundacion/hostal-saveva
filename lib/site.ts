import { WHATSAPP_NUMBER } from './contact';

/*
  What SAVEVA edits in Roomleo, shaped for these pages. Everything has a built-in value here or in
  the page, so the site is complete without Roomleo and only changes where they wrote something.
*/

export type Lang = 'es' | 'en';
export type Text = Record<Lang, string>;

type LocalText = Partial<Record<string, string>> | null;

/** The parts we use of GET /public/properties/{slug}. */
export interface RoomleoProperty {
  description: string | null;
  images: string[];
  phone: string | null;
  currency: string | null;
  room_types: {
    id: number;
    name: string;
    type: string;
    capacity: number;
    description: string | null;
    images: string[];
  }[];
  /** Null until they first save words, activities or contact links in Property information. */
  website: {
    languages: string[];
    headline: LocalText;
    intro: LocalText;
    /** Translations only: the main language is `description` above. */
    description: LocalText;
    highlights: { title: LocalText; text: LocalText; price_cents: number | null; price: LocalText; photo: string | null }[];
    contact: { email: string | null; whatsapp: string | null; instagram: string | null; facebook: string | null };
  } | null;
}

export interface Room {
  id: number;
  name: string;
  dorm: boolean;
  guests: number;
  description: string | null;
  photos: string[];
}

export interface Activity {
  title: Text;
  text: Text | null;
  price: Text | null;
  photo: string | null;
}

export interface Site {
  /** Replaces the dictionary's `home` words, only in the languages they wrote. */
  home: Record<Lang, { heroTitle?: string; heroSub?: string }>;
  /** Paragraphs. */
  about: Record<Lang, string[] | null>;
  hero: string;
  photos: string[];
  /** Null: show the built-in ones. */
  rooms: Room[] | null;
  activities: Activity[];
  contact: { whatsapp: string; phone: string | null; email: string; instagram: string; facebook: string | null };
}

export const builtIn: Site = {
  home: { es: {}, en: {} },
  about: { es: null, en: null },
  hero: '/hero-saveva-house.jpg',
  photos: [
    '/hero-saveva-house.jpg',
    '/gallery/zona-comun-1.jpg',
    '/gallery/patio-lectura.jpg',
    '/gallery/cocina-comun.jpg',
    '/gallery/juegos-mesa.jpg',
    '/gallery/pasillo-comun.jpg',
  ],
  rooms: null,
  activities: [],
  contact: {
    whatsapp: `+${WHATSAPP_NUMBER.slice(0, 2)} ${WHATSAPP_NUMBER.slice(2, 5)} ${WHATSAPP_NUMBER.slice(5)}`,
    phone: null,
    email: 'fundacion.saveva@gmail.com',
    instagram: 'https://instagram.com/hostalsaveva',
    facebook: null,
  },
};

const LANGS: Lang[] = ['es', 'en'];

export function siteFrom(property: RoomleoProperty): Site {
  const { website } = property;
  // Until they start, the details in Roomleo are whatever was imported there: not written for here.
  if (!website) return builtIn;

  const main = website.languages[0];
  const perLang = <T>(value: (lang: Lang) => T) => Object.fromEntries(LANGS.map((lang) => [lang, value(lang)])) as Record<Lang, T>;
  /** Both languages; a missing translation shows the main one. */
  const both = (text: LocalText): Text | null => {
    const fallback = text?.[main] ?? Object.values(text ?? {})[0];
    return fallback ? perLang((lang) => text?.[lang] ?? fallback) : null;
  };
  const description: LocalText = { ...website.description, ...(property.description && { [main]: property.description }) };

  return {
    home: perLang((lang) => ({ heroTitle: website.headline?.[lang], heroSub: website.intro?.[lang] })),
    about: perLang((lang) => paragraphs(description[lang])),
    hero: property.images[0] ?? builtIn.hero,
    photos: property.images.length ? property.images : builtIn.photos,
    rooms: property.room_types.map((type) => ({
      id: type.id,
      name: type.name,
      dorm: type.type === 'Dorm',
      guests: type.capacity,
      description: type.description,
      photos: type.images,
    })),
    activities: website.highlights.flatMap((item) => {
      const title = both(item.title);
      if (!title) return [];
      const price = item.price_cents !== null ? money(item.price_cents, property.currency) : null;
      return [{ title, text: both(item.text), price: price ? { es: price, en: price } : both(item.price), photo: item.photo }];
    }),
    contact: {
      whatsapp: website.contact.whatsapp ?? builtIn.contact.whatsapp,
      phone: property.phone,
      email: website.contact.email ?? builtIn.contact.email,
      instagram: website.contact.instagram ?? builtIn.contact.instagram,
      facebook: website.contact.facebook,
    },
  };
}

function paragraphs(text: string | undefined): string[] | null {
  const parts = (text ?? '').split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  return parts.length ? parts : null;
}

function money(cents: number, currency: string | null): string | null {
  if (!currency) return null;
  const amount = cents / 100;
  // COP, not $: a guest must not read pesos as dollars.
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency, currencyDisplay: 'code', maximumFractionDigits: Number.isInteger(amount) ? 0 : 2 }).format(amount);
}
