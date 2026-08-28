# BlurText — Text Animation 05

A reusable **blur-reveal text animation** component built with **Next.js 15**, **React 19**, **Tailwind CSS v4** and **Motion**.

Text starts blurred, faded and offset on the Y axis, then animates into place word-by-word (or letter-by-letter) once it scrolls into the viewport. Scroll triggering is handled by `IntersectionObserver`, so the animation fires only when the element is actually visible — and only once.

---

## Features

- Animate **by words** or **by letters**
- Reveal from the **top** or the **bottom**
- Per-element **stagger delay**
- Fully **custom keyframes** via `animationFrom` / `animationTo`
- Custom **easing** and **step duration**
- `onAnimationComplete` callback fired after the last element finishes
- Viewport-triggered with configurable `threshold` and `rootMargin`
- TypeScript, zero config, works with any Tailwind class through `className`

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) |
| UI | React 19 |
| Styling | Tailwind CSS v4 |
| Animation | Motion (`motion/react`) |
| Language | TypeScript |

---

## Getting Started

```bash
# 1. clone
git clone https://github.com/contacttahasin/TextAnimation-05.git
cd TextAnimation-05

# 2. install
npm install

# 3. run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
npm run start
```

---

## Usage

Import the component and pass it text. That is the minimum required setup:

```tsx
import BlurText from "./BlurText";

const handleAnimationComplete = () => {
  console.log('Animation completed!');
};

<BlurText
  text="Isn't this so cool?!"
  delay={200}
  animateBy="words"
  direction="top"
  onAnimationComplete={handleAnimationComplete}
  className="text-2xl mb-8"
/>
```

In this repository the component lives at `components/BlurText.tsx` and is imported through the `@/` path alias:

```tsx
'use client';

import BlurText from '@/components/BlurText';

export default function Home() {
  return (
    <BlurText
      text="Isn't this so cool?!"
      delay={200}
      animateBy="words"
      direction="top"
      className="text-5xl font-semibold"
    />
  );
}
```

> The component uses React hooks and `IntersectionObserver`, so any page or component that renders it must be a Client Component (`'use client'` at the top of the file).

### Letter-by-letter

```tsx
<BlurText
  text="Letter by letter reveal"
  delay={40}
  animateBy="letters"
  direction="top"
  className="text-4xl font-medium"
/>
```

### Reveal from the bottom

```tsx
<BlurText
  text="Rising from below the baseline"
  delay={120}
  animateBy="words"
  direction="bottom"
  className="text-4xl font-medium"
/>
```

### Custom keyframes

`animationFrom` is the starting snapshot, `animationTo` is an array of steps the animation passes through. Every key used across the snapshots is turned into a keyframe track, and the steps are spread evenly over `stepDuration * steps`.

```tsx
<BlurText
  text="Scale and blur together"
  delay={90}
  stepDuration={0.5}
  animationFrom={{ filter: 'blur(14px)', opacity: 0, scale: 0.8, y: 30 }}
  animationTo={[
    { filter: 'blur(6px)', opacity: 0.6, scale: 1.04, y: -6 },
    { filter: 'blur(0px)', opacity: 1, scale: 1, y: 0 }
  ]}
  className="text-4xl font-medium"
/>
```

### Custom easing

```tsx
<BlurText
  text="Eased reveal"
  easing={(t) => t * t * (3 - 2 * t)}
  className="text-4xl"
/>
```

---

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` | `string` | `''` | The text to animate. |
| `delay` | `number` | `200` | Stagger between elements, in **milliseconds**. Applied as `index * delay / 1000` seconds. |
| `className` | `string` | `''` | Extra classes on the wrapping `<p>`. Merged with `blur-text` and `flex flex-wrap`. |
| `animateBy` | `'words' \| 'letters'` | `'words'` | Split unit. `'words'` splits on spaces, `'letters'` on characters. |
| `direction` | `'top' \| 'bottom'` | `'top'` | Direction the text travels in from. `'top'` starts at `y: -50`, `'bottom'` at `y: 50`. |
| `threshold` | `number` | `0.1` | `IntersectionObserver` threshold that triggers the animation. |
| `rootMargin` | `string` | `'0px'` | `IntersectionObserver` root margin, useful to start the animation earlier. |
| `animationFrom` | `Record<string, string \| number>` | direction-based | Overrides the initial snapshot. |
| `animationTo` | `Array<Record<string, string \| number>>` | direction-based | Overrides the animation steps. |
| `easing` | `Easing \| Easing[]` | `(t) => t` | Motion easing function or array of easings. |
| `onAnimationComplete` | `() => void` | — | Fired once, after the **last** element finishes animating. |
| `stepDuration` | `number` | `0.35` | Duration of a single step, in **seconds**. Total duration is `stepDuration * (steps)`. |

---

## How It Works

1. **Split** — `text` is split into words or letters, each rendered inside its own `motion.span` with `display: inline-block`.
2. **Observe** — a single `IntersectionObserver` watches the wrapping `<p>`. On the first intersection it sets `inView` to `true` and unobserves the element, so the animation never replays.
3. **Build keyframes** — `buildKeyframes()` collects every key across `animationFrom` and `animationTo`, then produces a keyframe array per property, e.g. `filter: ['blur(10px)', 'blur(5px)', 'blur(0px)']`.
4. **Stagger** — each span receives `delay: (index * delay) / 1000`, so elements resolve one after another.
5. **Complete** — only the last span carries `onAnimationComplete`, so the callback fires exactly once.
6. **Performance** — `willChange: 'transform, filter, opacity'` hints the browser to promote each span to its own layer.

---

## Component Source

`components/BlurText.tsx`:

```tsx
'use client';

import { motion, type Transition, type Easing } from 'motion/react';
import { useEffect, useRef, useState, useMemo } from 'react';

type BlurTextProps = {
  text?: string;
  delay?: number;
  className?: string;
  animateBy?: 'words' | 'letters';
  direction?: 'top' | 'bottom';
  threshold?: number;
  rootMargin?: string;
  animationFrom?: Record<string, string | number>;
  animationTo?: Array<Record<string, string | number>>;
  easing?: Easing | Easing[];
  onAnimationComplete?: () => void;
  stepDuration?: number;
};

const buildKeyframes = (
  from: Record<string, string | number>,
  steps: Array<Record<string, string | number>>
): Record<string, Array<string | number>> => {
  const keys = new Set<string>([...Object.keys(from), ...steps.flatMap(s => Object.keys(s))]);

  const keyframes: Record<string, Array<string | number>> = {};
  keys.forEach(k => {
    keyframes[k] = [from[k], ...steps.map(s => s[k])];
  });
  return keyframes;
};

const BlurText: React.FC<BlurTextProps> = ({
  text = '',
  delay = 200,
  className = '',
  animateBy = 'words',
  direction = 'top',
  threshold = 0.1,
  rootMargin = '0px',
  animationFrom,
  animationTo,
  easing = (t: number) => t,
  onAnimationComplete,
  stepDuration = 0.35
}) => {
  const elements = animateBy === 'words' ? text.split(' ') : text.split('');
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(ref.current as Element);
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  const defaultFrom = useMemo(
    () =>
      direction === 'top' ? { filter: 'blur(10px)', opacity: 0, y: -50 } : { filter: 'blur(10px)', opacity: 0, y: 50 },
    [direction]
  );

  const defaultTo = useMemo(
    () => [
      {
        filter: 'blur(5px)',
        opacity: 0.5,
        y: direction === 'top' ? 5 : -5
      },
      { filter: 'blur(0px)', opacity: 1, y: 0 }
    ],
    [direction]
  );

  const fromSnapshot = animationFrom ?? defaultFrom;
  const toSnapshots = animationTo ?? defaultTo;

  const stepCount = toSnapshots.length + 1;
  const totalDuration = stepDuration * (stepCount - 1);
  const times = Array.from({ length: stepCount }, (_, i) => (stepCount === 1 ? 0 : i / (stepCount - 1)));

  return (
    <p ref={ref} className={`blur-text ${className} flex flex-wrap`}>
      {elements.map((segment, index) => {
        const animateKeyframes = buildKeyframes(fromSnapshot, toSnapshots);

        const spanTransition: Transition = {
          duration: totalDuration,
          times,
          delay: (index * delay) / 1000,
          ease: easing
        };

        return (
          <motion.span
            key={index}
            initial={fromSnapshot}
            animate={inView ? animateKeyframes : fromSnapshot}
            transition={spanTransition}
            onAnimationComplete={index === elements.length - 1 ? onAnimationComplete : undefined}
            style={{
              display: 'inline-block',
              willChange: 'transform, filter, opacity'
            }}
          >
            {segment === ' ' ? '\u00A0' : segment}
            {animateBy === 'words' && index < elements.length - 1 && '\u00A0'}
          </motion.span>
        );
      })}
    </p>
  );
};

export default BlurText;
```

---

## Project Structure

```
.
├── app
│   ├── globals.css      # Tailwind v4 entry + theme tokens
│   ├── layout.tsx       # Root layout and metadata
│   └── page.tsx         # Demo page with four BlurText variants
├── components
│   └── BlurText.tsx     # The animation component
├── next.config.ts
├── postcss.config.mjs   # @tailwindcss/postcss
├── tsconfig.json        # "@/*" path alias
└── package.json
```

---

## Deploy on Vercel

This project is a standard Next.js App Router app and needs no extra configuration on Vercel.

1. Push the repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import `TextAnimation-05`.
3. Vercel auto-detects the framework:
   - **Framework Preset:** Next.js
   - **Build Command:** `next build`
   - **Output Directory:** `.next`
   - **Install Command:** `npm install`
4. Click **Deploy**. No environment variables are required.

Or deploy from the terminal:

```bash
npm i -g vercel
vercel        # preview deployment
vercel --prod # production deployment
```

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run Next.js linting |

---

## License

MIT
