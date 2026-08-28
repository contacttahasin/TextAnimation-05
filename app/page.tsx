'use client';

import BlurText from '@/components/BlurText';

const handleAnimationComplete = () => {
  console.log('Animation completed!');
};

export default function Home() {
  return (
    <main className="min-h-screen w-full bg-[#05060a] text-white">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center gap-24 px-6 py-24">
        <section>
          <span className="mb-6 inline-block rounded-full border border-white/15 px-4 py-1 text-xs uppercase tracking-[0.2em] text-white/60">
            Text Animation 05
          </span>

          <BlurText
            text="Isn't this so cool?!"
            delay={200}
            animateBy="words"
            direction="top"
            onAnimationComplete={handleAnimationComplete}
            className="text-5xl font-semibold sm:text-7xl mb-8"
          />

          <BlurText
            text="A blur-reveal text animation for Next.js, Tailwind CSS and Motion."
            delay={60}
            animateBy="words"
            direction="bottom"
            className="max-w-2xl text-lg text-white/60 sm:text-xl"
          />
        </section>

        <section className="grid gap-14 border-t border-white/10 pt-16">
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/40">
              animateBy=&quot;letters&quot;
            </p>
            <BlurText
              text="Letter by letter reveal"
              delay={40}
              animateBy="letters"
              direction="top"
              className="text-3xl font-medium sm:text-5xl"
            />
          </div>

          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/40">
              direction=&quot;bottom&quot;
            </p>
            <BlurText
              text="Rising from below the baseline"
              delay={120}
              animateBy="words"
              direction="bottom"
              className="text-3xl font-medium sm:text-5xl"
            />
          </div>

          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/40">
              custom keyframes
            </p>
            <BlurText
              text="Scale and blur together"
              delay={90}
              animateBy="words"
              stepDuration={0.5}
              animationFrom={{ filter: 'blur(14px)', opacity: 0, scale: 0.8, y: 30 }}
              animationTo={[
                { filter: 'blur(6px)', opacity: 0.6, scale: 1.04, y: -6 },
                { filter: 'blur(0px)', opacity: 1, scale: 1, y: 0 }
              ]}
              className="text-3xl font-medium sm:text-5xl"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
