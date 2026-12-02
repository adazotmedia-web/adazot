"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { submitContact } from "@/app/actions/contact";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRight } from "@/components/ui/Icons";
import { CONTACT_LIMITS, EMPTY_CONTACT, validateContact, type ContactErrors, type ContactField, type ContactState } from "@/lib/contact";
import type { LabelsContent } from "@/lib/content/types";
import { cn } from "@/lib/utils";

const pkgValue = (name: string) => `Package: ${name}`;

export function ContactForm({
  title,
  intro,
  consentText,
  submitLabel,
  successTitle,
  successBody,
  privacyUrl,
  labels,
}: {
  title: string;
  intro: string;
  consentText: string;
  submitLabel: string;
  successTitle: string;
  successBody: string;
  privacyUrl: string;
  labels: LabelsContent;
}) {
  const [state, formAction, pending] = useActionState<ContactState, FormData>(submitContact, { status: "idle" });
  const [values, setValues] = useState(EMPTY_CONTACT);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastState, setLastState] = useState(state);
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // React to a new server response (adjusting state during render, per React docs).
  if (state !== lastState) {
    setLastState(state);
    if (state.status === "error") setErrors(state.fieldErrors ?? {});
    if (state.status === "success") {
      setValues(EMPTY_CONTACT);
      setErrors({});
      setShowSuccess(true);
    }
  }

  useEffect(() => {
    if (showSuccess) successRef.current?.focus();
  }, [showSuccess]);

  // Buttons anywhere on the page note what the visitor is asking about (a
  // package, a service, a discovery call). It is sent with the form as a
  // hidden field so the team sees it in Admin → Inquiries.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest<HTMLElement>("[data-quote],[data-quote-package],[data-quote-service],[data-quote-interest]");
      if (!link) return;
      const { quotePackage, quoteService, quoteInterest } = link.dataset;
      const interest = quotePackage ? pkgValue(quotePackage) : quoteService || quoteInterest || null;
      if (interest) setValues((v) => ({ ...v, interest }));
      setShowSuccess(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const touch = () => {
    if (!startedAt.current) startedAt.current = Date.now();
  };

  const update = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const field = event.target.name as ContactField;
    const value = event.target.value;
    touch();
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateContact(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const data = new FormData(event.currentTarget);
    data.set("startedAt", String(startedAt.current || ""));
    startTransition(() => formAction(data));
  };

  if (showSuccess) {
    return (
      <div className="flex min-h-[540px] flex-col justify-center rounded-[30px] bg-paper p-8 text-ink sm:p-12" data-theme="light">
        <div ref={successRef} tabIndex={-1} role="status" className="outline-none">
          <svg viewBox="0 0 64 64" className="size-16 text-sage-deep" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="32" cy="32" r="29" className="[stroke-dasharray:190] [stroke-dashoffset:190] motion-safe:animate-[draw_0.9s_ease-out_forwards] motion-reduce:[stroke-dashoffset:0]" />
            <path d="m20 33 8 8 16-17" className="[stroke-dasharray:50] [stroke-dashoffset:50] motion-safe:animate-[draw_0.6s_0.6s_ease-out_forwards] motion-reduce:[stroke-dashoffset:0]" />
          </svg>
          <h3 className="mt-8 font-serif text-[2.6rem] leading-[1.02]">{successTitle}</h3>
          <p className="mt-4 max-w-[40ch] text-[1.02rem] leading-relaxed text-muted">{successBody}</p>
        </div>
        <button type="button" onClick={() => setShowSuccess(false)} className={buttonClasses("outline", "md", "mt-10 self-start")}>
          {labels.formSendAnother}
        </button>
      </div>
    );
  }

  const serverMessage = state.status === "error" ? state.message : "";

  return (
    <div className="rounded-[30px] bg-paper p-6 text-ink shadow-[0_60px_120px_-60px_rgba(0,0,0,0.7)] sm:p-10" data-theme="light">
      <h3 className="font-serif text-[2.4rem] leading-none">{title}</h3>
      {intro ? <p className="mt-3 text-[0.9rem] text-muted">{intro}</p> : null}

      <form ref={formRef} action={formAction} onSubmit={onSubmit} noValidate className="mt-8 grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field id="cf-name" label={labels.formName} required error={errors.name}>
          <input id="cf-name" name="name" autoComplete="name" value={values.name} onChange={update} maxLength={CONTACT_LIMITS.name} {...aria("cf-name", errors.name)} className={inputClass(errors.name)} />
        </Field>
        <Field id="cf-company" label={labels.formCompany} required error={errors.company}>
          <input id="cf-company" name="company" autoComplete="organization" value={values.company} onChange={update} maxLength={CONTACT_LIMITS.company} {...aria("cf-company", errors.company)} className={inputClass(errors.company)} />
        </Field>
        <Field id="cf-email" label={labels.formEmail} required error={errors.email}>
          <input id="cf-email" name="email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={update} maxLength={CONTACT_LIMITS.email} {...aria("cf-email", errors.email)} className={inputClass(errors.email)} />
        </Field>
        <Field id="cf-phone" label={labels.formPhone} required error={errors.phone}>
          <input id="cf-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder={labels.formPhonePlaceholder} value={values.phone} onChange={update} maxLength={CONTACT_LIMITS.phone} {...aria("cf-phone", errors.phone)} className={inputClass(errors.phone)} />
        </Field>
        <input type="hidden" name="interest" value={values.interest} />
        <Field id="cf-message" label={labels.formMessage} required className="sm:col-span-2" error={errors.message}>
          <textarea
            id="cf-message"
            name="message"
            rows={4}
            value={values.message}
            onChange={update}
            maxLength={CONTACT_LIMITS.message}
            placeholder={labels.formMessagePlaceholder}
            {...aria("cf-message", errors.message)}
            className={cn(inputClass(errors.message), "h-auto resize-y py-3.5 leading-relaxed")}
          />
        </Field>

        {/* Consent */}
        <div className="sm:col-span-2">
          <label htmlFor="cf-consent" className="flex cursor-pointer items-start gap-3 text-[0.88rem] leading-relaxed text-ink/85">
            <input
              id="cf-consent"
              name="consent"
              type="checkbox"
              checked={values.consent}
              onChange={(e) => {
                touch();
                setValues((v) => ({ ...v, consent: e.target.checked }));
                if (errors.consent) setErrors((x) => ({ ...x, consent: undefined }));
              }}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? "cf-consent-error" : undefined}
              className="mt-0.5 size-5 shrink-0 cursor-pointer rounded-md accent-sage-deep"
            />
            <span>
              {consentText}
              {privacyUrl ? (
                <>
                  {" "}
                  <a href={privacyUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
                    {labels.footerPrivacy}
                  </a>
                  .
                </>
              ) : null}{" "}
              <span className="text-plum" aria-hidden="true">
                *
              </span>
              <span className="sr-only">(required)</span>
            </span>
          </label>
          {errors.consent ? (
            <p id="cf-consent-error" className="mt-2 pl-8 text-sm text-plum">
              {errors.consent}
            </p>
          ) : null}
        </div>

        {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="cf-website">Website</label>
          <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>

        <div className="sm:col-span-2">
          <button type="submit" disabled={pending} className={buttonClasses("dark", "lg", "w-full disabled:cursor-wait disabled:opacity-70")}>
            {pending ? labels.formSending : submitLabel}
            {!pending ? <ArrowUpRight size={16} /> : null}
          </button>
          <p role="alert" className={cn("mt-3 text-center text-sm font-semibold text-plum", !serverMessage && "sr-only")}>
            {serverMessage}
          </p>
        </div>
      </form>
    </div>
  );
}

function aria(id: string, error?: string) {
  return { "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined };
}

function inputClass(error?: string) {
  return cn(
    "h-[54px] w-full rounded-2xl border bg-cream/60 px-4 text-[1rem] text-ink transition-[border-color,background-color,box-shadow] placeholder:text-[#837e72]",
    "hover:border-ink/35 focus:border-sage-deep focus:bg-white focus:shadow-[0_0_0_4px_rgb(154_165_138/0.25)] focus:outline-none focus-visible:outline-none",
    error ? "border-plum" : "border-ink/12",
  );
}

function Field({
  id,
  label,
  required,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label id={`${id}-label`} htmlFor={id} className="mb-2 flex items-baseline justify-between gap-3 text-[0.85rem] font-bold">
        <span>
          {label}
          {required ? (
            <span className="text-plum" aria-hidden="true">
              {" "}
              *
            </span>
          ) : null}
          {required ? <span className="sr-only"> (required)</span> : null}
        </span>
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-plum">
          {error}
        </p>
      ) : null}
    </div>
  );
}
