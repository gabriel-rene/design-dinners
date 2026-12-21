/* eslint-disable @next/next/no-img-element -- local SVG brand asset */
import Link from "next/link";

/** The ticket-like card behind every link in the guest emails (cancel, opinion). */
export function GuestCard({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center px-5 py-14 md:py-20">
      <img src="/brand/mascot-full-color.svg" alt="" aria-hidden className="w-28 rotate-[7deg] md:w-32" />
      <div className="mt-6 w-full max-w-md rounded-2xl border-2 border-dd-black bg-dd-cream p-6 shadow-[4px_6px_0_0_var(--dd-black)]">
        {children}
      </div>
    </main>
  );
}

export function GuestNotice({ title, body }: { title: string; body: string }) {
  return (
    <GuestCard>
      <h1 className="font-display text-[clamp(1.75rem,7vw,2.25rem)] font-bold uppercase leading-[0.95] text-dd-red">
        {title}
      </h1>
      <p className="mt-3 leading-relaxed">{body}</p>
      <Link href="/" className="mt-5 inline-block font-bold text-dd-brown underline underline-offset-[3px]">
        Volver a la portada
      </Link>
    </GuestCard>
  );
}
