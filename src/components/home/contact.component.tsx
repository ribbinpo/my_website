import { useState } from "react";
import { Copy } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { toast } from "sonner";
import mascot448 from "@/assets/images/hero-mascot-448.webp";
import mascot896 from "@/assets/images/hero-mascot-896.webp";
import { Reveal } from "@/components/home/reveal.component";
import { DisplayHeading } from "@/components/home/section-heading.component";
import { contact, copy, type Locale } from "@/data/profile";
import { studioButton } from "@/lib/studio-button";

export function Contact({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [copyFailed, setCopyFailed] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopyFailed(false);
      toast.success(t.copied);
    } catch {
      setCopyFailed(true);
      toast.error(t.copyFailed);
    }
  }

  const social = [
    { href: contact.github, label: "GitHub", Icon: FaGithub },
    { href: contact.linkedin, label: "LinkedIn", Icon: FaLinkedinIn },
  ];

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="flex min-h-closing-section flex-col justify-center overflow-x-clip border-b border-primary bg-surface-container"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-gutter-lg px-gutter-md py-section md:grid-cols-12 md:px-page-margin">
        <div className="flex flex-col items-start gap-gutter-lg md:col-span-7">
          <Reveal className="flex flex-col gap-gutter-md">
            <p className="section-label font-label text-label-md text-primary uppercase">
              {t.contactLabel}
            </p>
            <DisplayHeading
              id="contact-title"
              className="text-display-contact-mobile md:text-display-contact-mobile lg:text-display-xl"
            >
              {t.contactTitle}
            </DisplayHeading>
          </Reveal>
          <Reveal index={2} className="flex max-w-full flex-col items-start gap-gutter-lg">
            <p className="max-w-xl text-body-lg text-on-surface">{t.contactText}</p>
            <div className="contact-email flex max-w-full flex-col items-start gap-gutter-lg">
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex min-h-11 max-w-full items-center border-b-2 border-primary font-display text-contact-link wrap-anywhere text-primary transition-colors duration-100 hover:border-emphasis hover:text-emphasis"
              >
                {contact.email}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className={studioButton({ variant: "primary", size: "md" })}
              >
                {t.copyEmail}
                <Copy aria-hidden="true" />
              </button>
            </div>
            {copyFailed && (
              <p role="status" className="copy-fallback text-body-sm text-on-surface">
                {t.copyFailed}{" "}
                <a
                  href={`mailto:${contact.email}`}
                  className="font-label font-semibold text-primary underline underline-offset-4 select-all"
                >
                  {contact.email}
                </a>
              </p>
            )}
            <ul className="flex flex-wrap items-center gap-gutter-sm">
              {social.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={studioButton({ variant: "surface", size: "sm" })}
                  >
                    <Icon aria-hidden="true" />
                    {label} <span aria-hidden="true">↗</span>
                    <span className="sr-only">{t.newTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        {/* Decorative echo of the hero. It stays still, so it needs no pause control. */}
        <div className="relative hidden md:col-span-5 md:block">
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 size-halo-tablet -translate-1/2 rounded-full border border-primary bg-accent-peach lg:size-halo"
          />
          <img
            src={mascot896}
            srcSet={`${mascot448} 448w, ${mascot896} 896w`}
            sizes="(min-width: 1024px) 480px, 288px"
            width={896}
            height={1200}
            alt=""
            loading="lazy"
            decoding="async"
            data-testid="contact-mascot"
            className="relative -my-gutter-lg h-auto w-full select-none"
          />
        </div>
      </div>
    </section>
  );
}
