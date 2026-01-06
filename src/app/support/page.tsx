'use client';

import type { ChangeEvent, FormEvent, JSX } from 'react';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const RESOURCES = [
  {
    name: 'Samaritans',
    url: 'https://www.samaritans.org/how-we-can-help/contact-samaritan',
  },
  {
    name: 'Therapy',
    url: 'https://www.nhs.uk/service-search/mental-health/find-an-NHS-talking-therapies-service',
  },
  {
    name: 'UKNA',
    url: 'https://ukna.org',
  },
] as const;

// More robust email regex that prevents common invalid patterns
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

export default function SupportPage(): JSX.Element {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [messageError, setMessageError] = useState('');
  const [formStatus, setFormStatus] = useState<FormStatus>('idle');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    let hasError = false;

    if (!name.trim()) {
      setNameError('Please enter your name');
      hasError = true;
    }

    if (!email.trim() || !EMAIL_REGEX.test(email)) {
      setEmailError('Please enter a valid email address');
      hasError = true;
    }

    if (!message.trim()) {
      setMessageError('Please enter your message');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    setFormStatus('submitting');

    try {
      const data = { name, email, message };
      const response = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      setFormStatus('success');
      setName('');
      setEmail('');
      setMessage('');
      setNameError('');
      setEmailError('');
      setMessageError('');

      // Reset success message after 5 seconds
      setTimeout(() => setFormStatus('idle'), 5000);
    } catch {
      setFormStatus('error');
      // Reset error message after 5 seconds
      setTimeout(() => setFormStatus('idle'), 5000);
    }
  };

  const isSubmitting = formStatus === 'submitting';

  return (
    <main className="flex min-h-screen flex-col">
      <section
        className="relative h-[1200px] w-full bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/support_2_ellegiacally_rotten.jpg')",
        }}
      >
        {/* Profile Image */}
        <div className="flex justify-center text-center sm:mx-12">
          <Image
            className="rounded-full"
            src="/images/support_1_ellegiacally_rotten.jpg"
            alt="Support contact"
            width={250}
            height={350}
            priority
          />
        </div>

        {/* Title */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ ease: 'easeInOut', duration: 1.5 }}
          className="my-10 text-5xl leading-relaxed tracking-[0.2rem]"
        >
          <h1
            className="my-10 text-center text-3xl leading-relaxed tracking-[0.2rem] text-[#dee5e3] sm:text-4xl"
            style={{ fontFamily: 'courier new' }}
          >
            Contact Me
          </h1>
        </motion.div>

        {/* Contact Form */}
        <motion.form
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ ease: 'easeInOut', duration: 1.5 }}
          className="mx-auto gap-4 px-4 sm:w-[40%]"
          onSubmit={(e) => void handleSubmit(e)}
        >
          {/* Success Message */}
          {formStatus === 'success' && (
            <div
              className="mb-6 border border-green-500 bg-green-900/50 p-4 text-center text-green-200"
              role="alert"
            >
              Thank you for your message. I&apos;ll be in touch soon.
            </div>
          )}

          {/* Error Message */}
          {formStatus === 'error' && (
            <div
              className="mb-6 border border-red-500 bg-red-900/50 p-4 text-center text-red-200"
              role="alert"
            >
              Something went wrong. Please try again later.
            </div>
          )}

          <div className="mb-6">
            <label htmlFor="name" className="sr-only">
              Name
            </label>
            <Input
              id="name"
              placeholder="Name"
              className={`border border-gray-300 ${
                nameError ? 'border-red-500' : ''
              } h-16 rounded-none bg-transparent p-2 focus:border-transparent focus:outline-none sm:w-full`}
              name="name"
              value={name}
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                setName(e.target.value);
                if (e.target.value.trim()) {
                  setNameError('');
                }
              }}
              onBlur={() =>
                setNameError(name.trim() ? '' : 'Please enter your name')
              }
              type="text"
              required
              disabled={isSubmitting}
              aria-invalid={!!nameError}
              aria-describedby={nameError ? 'name-error' : undefined}
            />
            {nameError && (
              <p id="name-error" className="mt-1 text-sm text-red-500">
                {nameError}
              </p>
            )}
          </div>

          <div className="mb-6">
            <label htmlFor="email" className="sr-only">
              Email
            </label>
            <Input
              id="email"
              placeholder="Email"
              name="email"
              value={email}
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                setEmail(e.target.value);
                if (e.target.value.trim()) {
                  setEmailError('');
                }
              }}
              onBlur={() =>
                setEmailError(
                  email.trim() && EMAIL_REGEX.test(email)
                    ? ''
                    : 'Please enter a valid email address'
                )
              }
              className={`border border-gray-300 ${
                emailError ? 'border-red-500' : ''
              } h-16 rounded-none bg-transparent p-2 focus:border-transparent focus:outline-none sm:w-full`}
              type="email"
              required
              disabled={isSubmitting}
              aria-invalid={!!emailError}
              aria-describedby={emailError ? 'email-error' : undefined}
            />
            {emailError && (
              <p id="email-error" className="mt-1 text-sm text-red-500">
                {emailError}
              </p>
            )}
          </div>

          <div className="mb-6">
            <label htmlFor="message" className="sr-only">
              Message
            </label>
            <textarea
              id="message"
              placeholder="What's on your mind?"
              className={`border border-gray-300 text-[#dee5e3] ${
                messageError ? 'border-red-500' : ''
              } h-[150px] w-full resize-none rounded-none bg-transparent p-2 focus:border-transparent focus:outline-none sm:w-full`}
              name="message"
              value={message}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) => {
                setMessage(e.target.value);
                if (e.target.value.trim()) {
                  setMessageError('');
                }
              }}
              onBlur={() =>
                setMessageError(
                  message.trim() ? '' : 'Please enter your message'
                )
              }
              required
              disabled={isSubmitting}
              aria-invalid={!!messageError}
              aria-describedby={messageError ? 'message-error' : undefined}
            />
            {messageError && (
              <p id="message-error" className="mt-1 text-sm text-red-500">
                {messageError}
              </p>
            )}
          </div>

          <div className="flex justify-center text-center">
            <Button
              variant="default"
              type="submit"
              disabled={isSubmitting}
              className="h-12 rounded-none border border-white px-6 py-3 font-bold hover:bg-[#898a8a] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="h-4 w-4 animate-spin"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Sending...
                </span>
              ) : (
                'Send'
              )}
            </Button>
          </div>
        </motion.form>

        {/* Resources Section */}
        <section
          className="container mx-auto flex w-full flex-col items-center md:my-32"
          style={{ padding: 'inherit' }}
          aria-labelledby="resources-heading"
        >
          <h2
            id="resources-heading"
            className="my-6 text-center text-3xl leading-relaxed tracking-[0.2rem] text-[#dee5e3] sm:text-4xl"
          >
            Resources
          </h2>

          <ul className="m-2 mx-auto my-12 flex w-full list-none flex-wrap justify-center gap-8 sm:gap-12">
            {RESOURCES.map((resource) => (
              <li
                key={resource.name}
                className="flex items-center rounded-none border border-white text-center transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-white/10"
              >
                <Link
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-4 font-bold text-gray-200"
                >
                  {resource.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </section>
    </main>
  );
}
