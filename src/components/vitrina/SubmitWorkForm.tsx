"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";

import { startVitrinaUpload, submitVitrinaWork } from "@/app/vitrina/enviar/actions";
import {
  hintClass,
  inputClass,
  labelClass,
  primaryBtn,
  selectClass,
  textareaClass,
} from "@/components/admin/formStyles";
import { createClient } from "@/lib/supabase/client";
import {
  BADGE_LABEL,
  BADGES,
  LIMITS,
  LINK_KEYS,
  LINK_LABEL,
  MAX_PHOTOS,
  checkImageFile,
  parseWorkFields,
  workRawFromFormData,
  type LinkKey,
  type UploadedImage,
  type WorkFieldErrors,
} from "@/lib/vitrina/validate";

import PhotoTray, { type Photo } from "./PhotoTray";

const LINK_PLACEHOLDER: Record<LinkKey, string> = {
  website: "https://tusitio.com",
  instagram: "@tuusuario",
  behance: "https://behance.net/tuusuario",
  linkedin: "https://linkedin.com/in/tuusuario",
  dribbble: "https://dribbble.com/tuusuario",
};

async function imageSize(file: File): Promise<{ width: number; height: number } | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size;
  } catch {
    return null; // damaged file, or not really an image
  }
}

const sameFile = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

function ErrorText({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} role="alert" className="text-sm font-medium text-dd-red">
      {text}
    </p>
  );
}

export default function SubmitWorkForm() {
  const [errors, setErrors] = useState<WorkFieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const [descriptionLength, setDescriptionLength] = useState(0);
  const [isPending, startTransition] = useTransition();
  // Photos already in Storage: a retry only sends what is missing.
  const uploaded = useRef(new Map<File, UploadedImage>());

  // Free every preview when the visitor leaves.
  const latestPhotos = useRef(photos);
  useEffect(() => {
    latestPhotos.current = photos;
  }, [photos]);
  useEffect(() => () => latestPhotos.current.forEach((photo) => URL.revokeObjectURL(photo.url)), []);

  const setImageError = (image?: string) => setErrors((prev) => ({ ...prev, image }));

  function addPhotos(files: File[]) {
    const problems: string[] = [];
    const fresh: File[] = [];
    for (const file of files) {
      const problem = checkImageFile(file);
      if (problem) problems.push(`${file.name}: ${problem}`);
      else if (![...photos.map((photo) => photo.file), ...fresh].some((other) => sameFile(other, file))) fresh.push(file);
    }
    const room = MAX_PHOTOS - photos.length;
    if (fresh.length > room) problems.push(`Caben hasta ${MAX_PHOTOS} fotos. Las demás no se añadieron.`);
    const added = fresh.slice(0, room).map((file) => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) }));
    setPhotos([...photos, ...added]);
    setImageError(problems.length > 0 ? problems.join(" ") : undefined);
  }

  function removePhoto(id: string) {
    const gone = photos.find((photo) => photo.id === id);
    if (gone) URL.revokeObjectURL(gone.url);
    setPhotos(photos.filter((photo) => photo.id !== id));
    setImageError(undefined);
  }

  function makeCover(id: string) {
    setPhotos([...photos].sort((a, b) => Number(b.id === id) - Number(a.id === id)));
  }

  async function ensureUploaded(file: File): Promise<UploadedImage | { message: string }> {
    const known = uploaded.current.get(file);
    if (known) return known;
    const size = await imageSize(file);
    if (!size) return { message: `No pudimos abrir ${file.name}. Quítala y prueba con otra.` };
    const ticket = await startVitrinaUpload(file.type, file.size);
    if (!ticket.ok) return { message: ticket.message };
    const { error } = await createClient()
      .storage.from("vitrina-pending")
      .uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
    if (error) return { message: `No pudimos subir ${file.name}. Intenta de nuevo.` };
    const image = { path: ticket.path, ...size };
    uploaded.current.set(file, image);
    return image;
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const fields = parseWorkFields(workRawFromFormData(formData));
    const nextErrors: WorkFieldErrors = fields.ok ? {} : { ...fields.errors };
    if (photos.length === 0) nextErrors.image = "Elige al menos una foto de tu obra.";
    setErrors(nextErrors);
    setMessage(null);
    if (Object.keys(nextErrors).length > 0) return;

    startTransition(async () => {
      try {
        const images: UploadedImage[] = [];
        for (const [i, photo] of photos.entries()) {
          setProgress(`Subiendo foto ${i + 1} de ${photos.length}…`);
          const upload = await ensureUploaded(photo.file);
          if ("message" in upload) {
            setMessage(upload.message);
            return;
          }
          images.push(upload);
        }
        setProgress(null);
        // The files already went straight to Storage: only their names go through Vercel.
        formData.set("images", JSON.stringify(images));
        const result = await submitVitrinaWork({ status: "idle" }, formData);
        if (result.status === "received") {
          setDone(true);
          return;
        }
        if (result.status === "error") {
          setErrors(result.errors ?? {});
          setMessage(result.message ?? null);
          if (result.errors?.image) uploaded.current.clear();
        }
      } catch {
        setMessage("Algo falló. Revisa tu conexión e intenta de nuevo.");
      } finally {
        setProgress(null);
      }
    });
  }

  if (done) {
    return (
      <section role="status" className="rounded-2xl border-2 border-dd-black bg-white p-8 text-center">
        <h2 className="font-display text-3xl font-bold uppercase text-dd-red">¡Gracias!</h2>
        <p className="mt-3 text-[15px] text-dd-black/80">Revisamos cada obra antes de publicarla.</p>
        <Link href="/vitrina" className={`${primaryBtn} mt-6`}>
          Ver La Vitrina
        </Link>
      </section>
    );
  }

  const describedBy = (id: string, hint?: boolean) =>
    [hint ? `${id}-hint` : null, errors[id as keyof WorkFieldErrors] ? `${id}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {/* Honeypot: hidden from people, irresistible to bots. */}
      <div aria-hidden="true" className="hidden">
        <label>
          Empresa
          <input name="empresa" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p className={hintClass}><span aria-hidden="true" className="text-dd-red">*</span> Obligatorio</p>

      <PhotoTray
        photos={photos}
        error={errors.image}
        disabled={isPending}
        onAdd={addPhotos}
        onRemove={removePhoto}
        onCover={makeCover}
      />

      <div className="space-y-1.5">
        <label htmlFor="title" className={`${labelClass} inline`}>Título de la obra</label>{" "}
        <span aria-hidden="true" className="text-dd-red">*</span>
        <input id="title" name="title" required aria-required="true" maxLength={LIMITS.title} className={inputClass}
          aria-invalid={Boolean(errors.title)} aria-describedby={describedBy("title")} />
        <ErrorText id="title-error" text={errors.title} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="description" className={labelClass}>Descripción (opcional)</label>
        <textarea id="description" name="description" maxLength={LIMITS.description} className={textareaClass}
          onChange={(e) => setDescriptionLength(e.target.value.length)}
          aria-invalid={Boolean(errors.description)} aria-describedby={describedBy("description", true)} />
        <p id="description-hint" className={hintClass}>{descriptionLength}/{LIMITS.description}</p>
        <ErrorText id="description-error" text={errors.description} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="name" className={`${labelClass} inline`}>Nombre</label>{" "}
          <span aria-hidden="true" className="text-dd-red">*</span>
          <input id="name" name="name" required aria-required="true" autoComplete="name" maxLength={LIMITS.name} className={inputClass}
            aria-invalid={Boolean(errors.name)} aria-describedby={describedBy("name")} />
          <ErrorText id="name-error" text={errors.name} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="role" className={`${labelClass} inline`}>Rol o disciplina</label>{" "}
          <span aria-hidden="true" className="text-dd-red">*</span>
          <input id="role" name="role" required aria-required="true" placeholder="Diseñadora gráfica" maxLength={LIMITS.role} className={inputClass}
            aria-invalid={Boolean(errors.role)} aria-describedby={describedBy("role")} />
          <ErrorText id="role-error" text={errors.role} />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className={`${labelClass} inline`}>Correo electrónico</label>{" "}
        <span aria-hidden="true" className="text-dd-red">*</span>
        <input id="email" name="email" required aria-required="true" type="email" autoComplete="email" maxLength={LIMITS.email} className={inputClass}
          aria-invalid={Boolean(errors.email)} aria-describedby={describedBy("email", true)} />
        <p id="email-hint" className={hintClass}>No se muestra públicamente. Solo lo usamos si hay que contactarte.</p>
        <ErrorText id="email-error" text={errors.email} />
      </div>

      <fieldset className="space-y-3" aria-describedby={describedBy("links", true)}>
        <legend className={labelClass}>Dónde encontrarte <span aria-hidden="true" className="text-dd-red">*</span></legend>
        <p id="links-hint" className={hintClass}>Al menos uno. Aparecen como botones en tu obra.</p>
        <div className="grid gap-3 md:grid-cols-2">
          {LINK_KEYS.map((key) => (
            <div key={key} className="space-y-1">
              <label htmlFor={`link_${key}`} className="text-sm font-medium text-dd-black">{LINK_LABEL[key]}</label>
              <input id={`link_${key}`} name={`link_${key}`} placeholder={LINK_PLACEHOLDER[key]} className={inputClass} />
            </div>
          ))}
        </div>
        <ErrorText id="links-error" text={errors.links} />
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="badge" className={labelClass}>¿Buscas trabajo o proyectos?</label>
        <select id="badge" name="badge" defaultValue="" className={selectClass} aria-describedby={describedBy("badge", true)}>
          <option value="">No por ahora</option>
          {BADGES.map((badge) => (
            <option key={badge} value={badge}>{BADGE_LABEL[badge]}</option>
          ))}
        </select>
        <p id="badge-hint" className={hintClass}>Sale como una etiqueta en tu obra. Así te encuentra quien quiere contratar.</p>
        <ErrorText id="badge-error" text={errors.badge} />
      </div>

      <div className="space-y-1.5">
        <label className="flex items-start gap-3 text-[15px] text-dd-black">
          <input type="checkbox" name="ownership" required aria-required="true" className="mt-1 h-4 w-4 accent-dd-red"
            aria-invalid={Boolean(errors.ownership)} aria-describedby={describedBy("ownership")} />
          <span>
            Esta obra es mía y autorizo que se muestre en Design Dinners.{" "}
            <span aria-hidden="true" className="text-dd-red">*</span>
          </span>
        </label>
        <ErrorText id="ownership-error" text={errors.ownership} />
      </div>

      {message && <p role="alert" className="rounded-md bg-dd-red/10 px-4 py-3 text-sm font-medium text-dd-red">{message}</p>}

      <button type="submit" disabled={isPending} className={primaryBtn}>
        {isPending ? (progress ?? "Enviando…") : "Enviar a revisión"}
      </button>
    </form>
  );
}
