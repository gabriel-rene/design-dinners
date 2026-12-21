"use client";

/* eslint-disable @next/next/no-img-element -- local object-URL previews */
import { hintClass, labelClass } from "@/components/admin/formStyles";
import { MAX_PHOTOS } from "@/lib/vitrina/validate";

/** One chosen photo, before it is uploaded. `url` is a local object URL. */
export type Photo = { id: string; file: File; url: string };

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dd-red focus-visible:ring-offset-2 focus-visible:ring-offset-dd-cream";

/** Picks, removes and orders the photos of one piece. The first one is the cover. */
export default function PhotoTray({
  photos,
  error,
  disabled,
  onAdd,
  onRemove,
  onCover,
}: {
  photos: Photo[];
  error?: string;
  disabled: boolean;
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  onCover: (id: string) => void;
}) {
  const empty = photos.length === 0;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p>
          <label htmlFor="photos" className={`${labelClass} inline`}>Fotos de la obra</label>{" "}
          <span aria-hidden="true" className="text-dd-red">*</span>
        </p>
        {!empty && (
          <p aria-live="polite" className={`${hintClass} tabular-nums`}>{photos.length} de {MAX_PHOTOS}</p>
        )}
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo, i) => (
          <li key={photo.id} className="min-w-0">
            <div className="relative overflow-hidden rounded-lg border border-dd-black/20 bg-white">
              <img src={photo.url} alt={`Foto ${i + 1}: ${photo.file.name}`} className="aspect-square w-full object-contain" />
              {i === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-dd-yellow px-2.5 py-0.5 text-xs font-bold text-dd-black">Portada</span>
              )}
              <button
                type="button"
                disabled={disabled}
                onClick={() => onRemove(photo.id)}
                aria-label={`Quitar foto ${i + 1}`}
                className={`absolute right-0 top-0 grid h-11 w-11 place-items-center rounded-full ${focusRing} disabled:opacity-50`}
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-dd-black text-dd-cream">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="M2 2l8 8M10 2l-8 8" />
                  </svg>
                </span>
              </button>
            </div>
            {i > 0 && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onCover(photo.id)}
                aria-label={`Usar la foto ${i + 1} de portada`}
                className={`min-h-11 rounded-sm text-[13px] font-semibold underline decoration-dd-red decoration-2 underline-offset-4 ${focusRing} disabled:opacity-50`}
              >
                Usar de portada
              </button>
            )}
          </li>
        ))}

        {photos.length < MAX_PHOTOS && (
          <li className={empty ? "col-span-full" : "min-w-0"}>
            <input
              id="photos"
              type="file"
              multiple
              required={empty}
              aria-required="true"
              disabled={disabled}
              accept="image/jpeg,image/png,image/webp"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "photos-hint photos-error" : "photos-hint"}
              onChange={(event) => {
                onAdd(Array.from(event.target.files ?? []));
                event.target.value = ""; // the same file can be picked again after removing it
              }}
              className="peer sr-only"
            />
            <label
              htmlFor="photos"
              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-dd-black/35 bg-white/60 px-3 text-center text-[15px] font-semibold transition-colors hover:border-dd-red hover:bg-white peer-focus-visible:border-dd-red peer-focus-visible:ring-2 peer-focus-visible:ring-dd-red/40 peer-disabled:cursor-default peer-disabled:opacity-50 ${
                empty ? "min-h-40" : "aspect-square"
              }`}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden className="text-dd-red">
                <path d="M12 5v14M5 12h14" />
              </svg>
              {empty ? "Elegir fotos" : "Añadir más"}
            </label>
          </li>
        )}
      </ul>

      <p id="photos-hint" className={hintClass}>
        Hasta {MAX_PHOTOS} fotos de la misma obra. JPG, PNG o WebP, 4.5 MB cada una. La primera es la portada.
      </p>
      {error && (
        <p id="photos-error" role="alert" className="text-sm font-medium text-dd-red">{error}</p>
      )}
    </div>
  );
}
