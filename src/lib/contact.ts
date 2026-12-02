/** Inquiry-form rules shared by the browser (instant feedback) and the server (authoritative). */

export const CONTACT_LIMITS = {
  name: 100,
  company: 120,
  email: 160,
  phone: 30,
  /** Hidden: which button brought the visitor to the form (e.g. a package). */
  interest: 80,
  message: 3000,
} as const;

export type ContactField = keyof typeof CONTACT_LIMITS;
export type ContactValues = Record<ContactField, string> & { consent: boolean };
export type ContactErrors = Partial<Record<ContactField | "consent", string>>;

export const EMPTY_CONTACT: ContactValues = {
  name: "",
  company: "",
  email: "",
  phone: "",
  interest: "",
  message: "",
  consent: false,
};

export type ContactState =
  | { status: "idle" }
  | { status: "success"; at: number }
  | { status: "error"; message: string; fieldErrors?: ContactErrors };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s().-]{5,24}$/;

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (values.company.trim().length < 2) errors.company = "Please tell us your business or brand name.";
  if (!EMAIL_RE.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (!PHONE_RE.test(values.phone.trim())) errors.phone = "Please enter a phone or WhatsApp number, including the country code.";
  if (values.message.trim().length < 10) errors.message = "A sentence or two about your project helps us prepare.";
  if (!values.consent) errors.consent = "Please confirm we can contact you about this inquiry.";
  for (const key of Object.keys(CONTACT_LIMITS) as ContactField[]) {
    if (values[key].length > CONTACT_LIMITS[key]) errors[key] = `Please keep this under ${CONTACT_LIMITS[key]} characters.`;
  }
  return errors;
}
