import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach tailwind-merge the Studio 01 type and spacing tokens from index.css,
// otherwise `text-label-md` is read as a color and dropped next to `text-primary`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display-xl', 'display-lg', 'display-hero-mobile', 'display-contact-mobile',
        'display-md', 'display-md-mobile', 'headline-md', 'contact-link', 'title-lg', 'title-md',
        'body-lg', 'body-md', 'body-sm',
        'label-lg', 'label-md', 'label-sm',
      ],
      spacing: [
        'gutter-xs', 'gutter-sm', 'gutter-md', 'gutter-lg', 'gutter-xl',
        'section', 'page-margin', 'header', 'footer', 'footer-tablet', 'footer-mobile',
        'halo', 'halo-tablet', 'halo-mobile', 'mascot-tablet', 'mascot-mobile',
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
