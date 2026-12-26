import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  MapPin,
  Instagram,
  Linkedin,
  Send,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import Tilt3DCard from './Tilt3DCard';

const PROJECT_TYPES = [
  'Instagram Reels / YouTube Shorts',
  'Brand Promo / Commercial Ad',
  'Event / 4K Live Shoot Video',
  'Creator Vlog / Talking Head',
  'Monthly Editing Retainer',
];

const TO_EMAIL = 'sajilsharon79@gmail.com';
const INSTAGRAM_URL = 'https://www.instagram.com/throttle_specter/';
const LINKEDIN_URL =
  'https://www.linkedin.com/in/sajil-sharon-?utm_source=share_via&utm_content=profile&utm_medium=member_android';

function buildFormalEmail({ name, email, projectType, details, submittedAt }) {
  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanDetails = details.trim();

  const subject = `Video Editing Enquiry — ${projectType} | ${cleanName}`;
  const body = [
    'Dear Sajil (Poseiden Edits),',
    '',
    'I hope this email finds you well. I am reaching out to enquire about your video editing services. Please find my project information below:',
    '',
    `• Client Name: ${cleanName}`,
    `• Reply Email: ${cleanEmail}`,
    `• Project Type: ${projectType}`,
    `• Submitted On: ${submittedAt}`,
    '',
    'Project Details & Footage Link:',
    cleanDetails,
    '',
    'Kindly let me know your availability and the next steps to proceed. Looking forward to collaborating with you.',
    '',
    'Best regards,',
    cleanName,
  ].join('\n');

  const mailtoUrl = `mailto:${TO_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    TO_EMAIL
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return { subject, body, mailtoUrl, gmailUrl };
}

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    projectType: PROJECT_TYPES[0],
    message: '',
  });

  const [generatedMail, setGeneratedMail] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(TO_EMAIL);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyDraft = () => {
    if (!generatedMail) return;
    navigator.clipboard?.writeText(generatedMail.body);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submittedAt = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const mail = buildFormalEmail({
      name: formData.name,
      email: formData.email,
      projectType: formData.projectType,
      details: formData.message,
      submittedAt,
    });

    setGeneratedMail(mail);

    // Redirect to the user's default mail client with pre-filled formal email
    window.location.href = mail.mailtoUrl;
  };

  return (
    <section id="contact" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Column: Email & Social Info */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <span className="inline-block rounded-full border border-white/20 bg-[#6D001A]/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
              Get in Touch
            </span>

            <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
              Ready to Upgrade Your{' '}
              <span className="text-gradient-burgundy">Video Content?</span>
            </h2>

            <p className="mt-4 text-base leading-relaxed text-white/70">
              Have raw footage ready to transform? Fill in the project details to generate a formal email and open your mail app ready to send to <strong className="text-white">Sajil</strong>.
            </p>

            <div className="mt-8 space-y-4">
              {/* Email Card */}
              <Tilt3DCard maxTilt={5} glareOpacity={0.16}>
                <div className="gloss-card flex items-center justify-between gap-3 rounded-2xl p-4">
                  <a
                    href={`mailto:${TO_EMAIL}`}
                    className="flex min-w-0 items-center gap-3.5"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-[#6D001A]/50 text-white">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-white/60">Direct Email</div>
                      <div className="truncate text-sm font-semibold text-white">
                        {TO_EMAIL}
                      </div>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white/80 transition hover:bg-white/15 hover:text-white"
                  >
                    {copiedEmail ? (
                      <Check className="h-4 w-4 text-[#F4B8C4]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </Tilt3DCard>

              {/* Instagram */}
              <Tilt3DCard maxTilt={5} glareOpacity={0.16}>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gloss-card flex items-center gap-3.5 rounded-2xl p-4 transition hover:border-white/35"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-[#6D001A]/50 text-white">
                    <Instagram className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-white/60">Instagram</div>
                    <div className="text-sm font-semibold text-white">
                      @throttle_specter
                    </div>
                  </div>
                </a>
              </Tilt3DCard>

              {/* LinkedIn */}
              <Tilt3DCard maxTilt={5} glareOpacity={0.16}>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gloss-card flex items-center gap-3.5 rounded-2xl p-4 transition hover:border-white/35"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-[#6D001A]/50 text-white">
                    <Linkedin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-white/60">LinkedIn</div>
                    <div className="text-sm font-semibold text-white">
                      Sajil Sharon
                    </div>
                  </div>
                </a>
              </Tilt3DCard>

              {/* Studio Region */}
              <Tilt3DCard maxTilt={5} glareOpacity={0.16}>
                <div className="gloss-card flex items-center gap-3.5 rounded-2xl p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-[#6D001A]/50 text-white">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-white/60">Studio Region</div>
                    <div className="text-sm font-semibold text-white">
                      Tamil Nadu, India
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </motion.div>

          {/* Right Column: Default Formal Mail Generator */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="gloss-card rounded-3xl p-6 sm:p-8">
              <h3 className="font-heading text-2xl font-bold text-white">
                Send an Email Enquiry
              </h3>
              <p className="mt-1 text-sm text-white/65">
                Fill in your details below to open your email page with a pre-written formal enquiry.
              </p>

              {generatedMail ? (
                <div className="mt-6 space-y-5">
                  <div className="rounded-2xl border border-white/20 bg-[#6D001A]/30 p-5">
                    <div className="flex items-center gap-2.5 text-white">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#F4B8C4]" />
                      <h4 className="font-heading text-base font-bold">
                        Formal Email Prepared &amp; Redirected
                      </h4>
                    </div>
                    <p className="mt-1.5 text-xs text-white/75">
                      Your mail app should open automatically. If it didn&apos;t, use Gmail Web or open your mail app below:
                    </p>

                    <pre className="mt-4 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-xl border border-white/15 bg-black/60 p-4 font-mono text-xs leading-relaxed text-white/85">
                      {generatedMail.body}
                    </pre>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={generatedMail.mailtoUrl}
                      className="btn-gloss-burgundy inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Open Default Mail App</span>
                    </a>

                    <a
                      href={generatedMail.gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gloss-dark inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                    >
                      <ExternalLink className="h-4 w-4 text-[#F4B8C4]" />
                      <span>Open in Gmail</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="btn-gloss-dark inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
                    >
                      {copiedDraft ? (
                        <>
                          <Check className="h-4 w-4 text-[#F4B8C4]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-[#F4B8C4]" />
                          <span>Copy Text</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setGeneratedMail(null)}
                      className="btn-gloss-dark inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
                    >
                      Edit Details
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block text-xs font-semibold text-white/80"
                      >
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={80}
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Arjun"
                        className="w-full rounded-xl border border-white/20 bg-black/45 px-4 py-3 text-sm text-white placeholder-white/45 backdrop-blur-md transition focus:border-[#C81E4A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-1.5 block text-xs font-semibold text-white/80"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-white/20 bg-black/45 px-4 py-3 text-sm text-white placeholder-white/45 backdrop-blur-md transition focus:border-[#C81E4A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-project-type"
                      className="mb-1.5 block text-xs font-semibold text-white/80"
                    >
                      Project Type *
                    </label>
                    <select
                      id="contact-project-type"
                      name="projectType"
                      value={formData.projectType}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-white/20 bg-black/45 px-4 py-3 text-sm text-white backdrop-blur-md transition focus:border-[#C81E4A] focus:outline-none"
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block text-xs font-semibold text-white/80"
                    >
                      Project Details &amp; Footage Link *
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      minLength={5}
                      maxLength={2000}
                      rows={4}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Share your video concept, Google Drive raw footage link, desired style, or deadline..."
                      className="w-full resize-y rounded-xl border border-white/20 bg-black/45 px-4 py-3 text-sm text-white placeholder-white/45 backdrop-blur-md transition focus:border-[#C81E4A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-gloss-burgundy inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
                  >
                    <Send className="h-4 w-4" />
                    <span>Generate &amp; Open Email</span>
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
