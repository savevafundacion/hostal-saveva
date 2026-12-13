'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import MainLayout from '@/components/MainLayout';

/** Every photo SAVEVA keeps in Roomleo: the hostel's first, then each room's. */
export default function GaleriaPage() {
  const { t, language, site } = useApp();
  const es = language === 'es';
  const viewer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(0);

  const sections = [
    { title: null, photos: site.photos },
    ...(site.rooms ?? []).filter((room) => room.photos.length > 0).map((room) => ({ title: room.name, photos: room.photos })),
  ];
  const photos = sections.flatMap((section) => section.photos.map((src) => ({ src, alt: section.title ?? 'Hostal SAVEVA' })));
  const shown = photos[open] ?? photos[0];
  const step = (by: number) => setOpen((current) => (current + by + photos.length) % photos.length);

  let index = 0;

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h1 className="font-display font-black text-3xl sm:text-5xl text-saveva-blue dark:text-white tracking-tight mb-4">
            {t('gallery', 'nav')}
          </h1>
          <div className="w-16 h-1 bg-saveva-orange mx-auto"></div>
        </div>

        <div className="space-y-14">
          {sections.map((section, s) => (
            <section key={s}>
              {section.title && (
                <h2 className="font-display font-black text-xl sm:text-2xl text-saveva-blue dark:text-white mb-5">{section.title}</h2>
              )}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {section.photos.map((src) => {
                  const position = index++;
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => {
                        setOpen(position);
                        viewer.current?.showModal();
                      }}
                      aria-label={es ? 'Ampliar foto' : 'Enlarge photo'}
                      className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-sm group focus:outline-none focus-visible:ring-2 focus-visible:ring-saveva-orange"
                    >
                      <Image
                        src={src}
                        alt={photos[position].alt}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>

      <dialog
        ref={viewer}
        aria-label={t('gallery', 'nav')}
        onClick={(e) => e.target === e.currentTarget && viewer.current?.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
        className="m-auto w-[min(92vw,1100px)] h-[85vh] max-w-none max-h-none bg-transparent backdrop:bg-slate-950/90"
      >
        <div className="relative w-full h-full pointer-events-none">
          <Image src={shown.src} alt={shown.alt} fill className="object-contain" sizes="92vw" />
          <button
            type="button"
            onClick={() => viewer.current?.close()}
            aria-label={es ? 'Cerrar' : 'Close'}
            className="pointer-events-auto absolute top-2 right-2 p-2.5 rounded-full bg-slate-950/70 text-white hover:bg-slate-950"
          >
            <X className="w-5 h-5" />
          </button>
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={es ? 'Foto anterior' : 'Previous photo'}
                className="pointer-events-auto absolute left-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-950/70 text-white hover:bg-slate-950"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={es ? 'Foto siguiente' : 'Next photo'}
                className="pointer-events-auto absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-950/70 text-white hover:bg-slate-950"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      </dialog>
    </MainLayout>
  );
}
