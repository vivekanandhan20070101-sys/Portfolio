import { motion, useReducedMotion } from 'framer-motion';

/** Scroll-reveal wrapper; collapses to a plain fade when reduced motion is preferred. */
export default function Reveal({ children, delay = 0, y = 28, className }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: reduce ? 0.01 : 0.6, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
