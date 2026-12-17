import type { Metadata } from "next";
import { Logo } from "@/components/brand/Logo";
import { notFound } from "@/content/site";

export const metadata: Metadata = { title: notFound.title };

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-[6vw] py-[18vh]">
      <div className="flex flex-col items-center text-center">
        <Logo variant="full" tone="navy" className="mb-[6vh] w-[200px]" />
        <h1 className="mb-[4vh] max-w-[18ch] text-[clamp(32px,4.4vw,72px)]">{notFound.line}</h1>
        <a
          href={notFound.home.href}
          className="inline-flex min-h-[50px] items-center rounded-full bg-orange px-6 text-[19px] font-bold text-white no-underline transition-transform duration-[250ms] hover:-translate-y-[3px]"
        >
          {notFound.home.label}
        </a>
      </div>
    </main>
  );
}
