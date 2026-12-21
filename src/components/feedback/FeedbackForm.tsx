"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";

import { submitFeedback, type FeedbackResult } from "@/app/opinion/[token]/actions";
import { labelClass, textareaClass } from "@/components/admin/formStyles";
import { MAX_ANSWER, QUESTIONS, RATING_LABEL, RATINGS, parseFeedback, type FeedbackErrors } from "@/lib/feedback/validate";

import { Star } from "./Stars";

const MESSAGES: Record<"answered" | "invalid" | "error", string> = {
  answered: "Ya nos habías dado tu opinión. ¡Gracias!",
  invalid: "Este enlace ya no es válido.",
  error: "No pudimos guardar tu opinión. Intenta de nuevo.",
};

const legendClass = "text-[15px] font-bold";
const Required = () => <span aria-hidden="true" className="text-dd-red">*</span>;

function ErrorText({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return <p id={id} role="alert" className="mt-2 text-sm font-medium text-dd-red">{text}</p>;
}

export default function FeedbackForm({ token, eventTitle, eventDate }: { token: string; eventTitle: string; eventDate: string }) {
  const [attended, setAttended] = useState<"si" | "no" | null>(null);
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<FeedbackErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  // The form disappears on success: take keyboard and screen reader users along.
  useEffect(() => {
    if (done) thanks.current?.focus();
  }, [done]);

  // After a failed check, go to the first field that needs attention.
  useEffect(() => {
    if (Object.keys(errors).length > 0) form.current?.querySelector<HTMLElement>("[data-invalid='true'], [aria-invalid='true']")?.focus();
  }, [errors]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const parsed = parseFeedback(formData);
    setMessage(null);
    setErrors(parsed.ok ? {} : parsed.errors);
    if (!parsed.ok) return;
    startTransition(async () => {
      const result = await submitFeedback(token, formData).catch((): FeedbackResult => ({ status: "error" }));
      if (result.status === "done") setDone(true);
      else if (result.status === "fields") setErrors(result.errors);
      else setMessage(MESSAGES[result.status]);
    });
  }

  if (done) {
    return (
      <>
        <h1 ref={thanks} tabIndex={-1} className="font-display text-[clamp(1.75rem,7vw,2.25rem)] font-bold uppercase leading-[0.95] text-dd-red outline-none">
          ¡Gracias!
        </h1>
        <p className="mt-3 leading-relaxed">Leemos cada respuesta antes de planificar el próximo evento.</p>
        <Link href="/eventos" className="mt-5 inline-block font-bold text-dd-brown underline underline-offset-[3px]">
          Ver los próximos eventos
        </Link>
      </>
    );
  }

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="flex flex-col gap-7">
      <div>
        <h1 className="font-display text-[clamp(1.75rem,7vw,2.25rem)] font-bold uppercase leading-[0.95] text-dd-red">
          ¿Cómo estuvo?
        </h1>
        <p className="mt-3 font-semibold leading-snug [overflow-wrap:anywhere]">
          {eventTitle}
          <span className="block font-normal first-letter:uppercase">{eventDate}</span>
        </p>
        <p className="mt-3 text-[15px] leading-relaxed">
          Tu respuesta nos llega sin tu nombre. Solo guardamos que ya contestaste, para no preguntarte otra vez.
        </p>
      </div>

      <fieldset aria-describedby={errors.attended ? "attended-error" : undefined}>
        <legend className={legendClass}>¿Fuiste? <Required /></legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {([["si", "Sí, fui"], ["no", "No pude ir"]] as const).map(([value, label]) => (
            <label key={value} className="relative cursor-pointer">
              <input
                type="radio"
                name="attended"
                value={value}
                required
                checked={attended === value}
                onChange={() => {
                  setAttended(value);
                  setErrors({});
                }}
                data-invalid={Boolean(errors.attended)}
                className="peer sr-only"
              />
              <span className="flex min-h-12 items-center justify-center rounded-full border-2 border-dd-black bg-white px-4 text-[15px] font-bold transition-colors peer-checked:bg-dd-black peer-checked:text-dd-cream peer-focus-visible:ring-2 peer-focus-visible:ring-dd-red peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-dd-cream">
                {label}
              </span>
            </label>
          ))}
        </div>
        <ErrorText id="attended-error" text={errors.attended} />
      </fieldset>

      {attended === "si" && (
        <fieldset aria-describedby={errors.rating ? "rating-error" : undefined}>
          <legend className={legendClass}>¿Cuántas estrellas le das? <Required /></legend>
          <div className="mt-1 flex items-center">
            {RATINGS.map((value) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name="rating"
                  value={value}
                  required
                  checked={rating === value}
                  onChange={() => {
                    setRating(value);
                    setErrors((prev) => ({ ...prev, rating: undefined }));
                  }}
                  data-invalid={Boolean(errors.rating)}
                  className="peer sr-only"
                />
                <span className="grid h-12 w-12 place-items-center rounded-lg transition-transform duration-150 ease-out hover:scale-110 peer-focus-visible:ring-2 peer-focus-visible:ring-dd-red motion-reduce:transition-none motion-reduce:hover:scale-100">
                  <Star filled={value <= rating} size={36} />
                </span>
                <span className="sr-only">{value === 1 ? "1 estrella" : `${value} estrellas`}: {RATING_LABEL[value]}</span>
              </label>
            ))}
          </div>
          <p aria-hidden className="mt-1 min-h-6 text-[15px] font-semibold">
            {rating > 0 && RATING_LABEL[rating as (typeof RATINGS)[number]]}
          </p>
          <ErrorText id="rating-error" text={errors.rating} />
        </fieldset>
      )}

      {attended && (
        <>
          {QUESTIONS.filter((question) => !question.ifAttended || attended === "si").map(({ key, label }) => (
            <div key={key}>
              <label htmlFor={key} className={`${labelClass} text-[15px]`}>
                {label} <span className="font-normal">(opcional)</span>
              </label>
              <textarea
                id={key}
                name={key}
                maxLength={MAX_ANSWER}
                rows={3}
                aria-invalid={Boolean(errors[key])}
                aria-describedby={errors[key] ? `${key}-error` : undefined}
                className={`${textareaClass} mt-2 min-h-[5.5rem] text-base`}
              />
              <ErrorText id={`${key}-error`} text={errors[key]} />
            </div>
          ))}
        </>
      )}

      <div>
        {message && <p role="alert" className="mb-3 text-sm font-medium text-dd-red">{message}</p>}
        <button
          type="submit"
          disabled={isPending}
          className="flex min-h-[50px] w-full items-center justify-center rounded-full border-2 border-dd-black bg-dd-red px-5 py-2 text-[15px] font-bold text-dd-cream dd-btn disabled:opacity-70"
        >
          {isPending ? "Enviando…" : "Enviar mi opinión"}
        </button>
      </div>
    </form>
  );
}
