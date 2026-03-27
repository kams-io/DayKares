/** @type {import('framer-motion').Variants} */
export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  }),
}

/** @type {import('framer-motion').Variants} */
export const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

/** @type {import('framer-motion').Variants} */
export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.45 } },
}
