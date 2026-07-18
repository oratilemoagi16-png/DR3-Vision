import Image from 'next/image';
import { cookies } from 'next/headers';
import { Suspense } from 'react';
import { LocalePicker } from './locale-picker';
import { LoginForm } from './login-form';
import { VisionIntro } from './vision-intro';

// Auth surface — uses the dark + canonical-logo treatment per ADR-0014.
export const metadata = { title: 'Sign in — DR3-Vision' };

export default async function LoginPage() {
  // The intro is gated by a session cookie (not browser storage) so the
  // decision can be made server-side and rendered without hydration tricks.
  const cookieStore = await cookies();
  const introSeen = !!cookieStore.get('dr3_intro_seen')?.value;
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-dr3-space px-6">
      <div className="flex w-full max-w-md flex-col items-center gap-8">
        <Image
          src="/brand/dr3-vision-logo.jpg"
          alt="DR3-Vision"
          width={1168}
          height={784}
          priority
          // Screen-blend drops the logo's near-black field so the cyan eye +
          // wordmark float on the deep-space page — and it matches the intro's
          // treatment, so the cinematic logo hands off seamlessly to this one.
          className="h-auto w-full mix-blend-screen drop-shadow-[0_0_22px_rgba(80,240,224,0.28)]"
        />
        {/* Locale picker sits above the form so a non-English-speaking
            operator can switch languages BEFORE attempting credentials. */}
        <LocalePicker />
        {/* Suspense boundary needed because LoginForm uses useSearchParams */}
        <Suspense fallback={<div className="h-48 w-full" />}>
          <LoginForm />
        </Suspense>
      </div>
      <VisionIntro seen={introSeen} />
    </main>
  );
}
