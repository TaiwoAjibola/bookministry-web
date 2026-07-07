'use client'

import { motion } from 'framer-motion'

export default function CinematicLoader() {
  return (
    <div className="fixed inset-0 bg-black z-[100] flex items-center justify-center">
      {/* Beam of light */}
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: '40vh' }}
        transition={{ duration: 2, ease: 'easeOut' }}
        className="absolute top-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-amber-400/60 to-transparent"
      />

      {/* Book (CSS procedural) */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 1, duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
        className="relative"
      >
        <div
          className="w-28 h-40 bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-sm shadow-2xl"
          style={{ boxShadow: '0 0 60px rgba(202, 138, 4, 0.15), 0 20px 40px rgba(0,0,0,0.8)' }}
        >
          {/* Gold spine emblem */}
          <div className="absolute top-8 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-amber-500/60" />
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-amber-500/60" />
        </div>
      </motion.div>

      {/* Text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-1/4 left-1/2 -translate-x-1/2 text-center"
      >
        <p className="font-heading text-sm text-zinc-400 tracking-[0.2em] uppercase">Sovereign Grace</p>
      </motion.div>

      {/* Progress bar */}
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: '200px' }}
        transition={{ delay: 1.5, duration: 2, ease: 'easeInOut' }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 h-px bg-amber-400/50"
      />
    </div>
  )
}