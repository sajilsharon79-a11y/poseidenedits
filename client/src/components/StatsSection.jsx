import React from 'react';
import { motion } from 'framer-motion';
import Tilt3DCard from './Tilt3DCard';

const STATS = [
  { value: '100+', label: 'Edits Delivered' },
  { value: '24–48h', label: 'Turnaround' },
  { value: '4K 60FPS', label: 'Master Export Quality' },
  { value: '100%', label: 'Client Satisfaction' },
];

export default function StatsSection() {
  return (
    <section aria-label="Studio Metrics" className="py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
            >
              <Tilt3DCard maxTilt={8} glareOpacity={0.2}>
                <div className="gloss-card flex h-full flex-col items-center justify-center rounded-2xl p-6 text-center sm:p-7">
                  <div className="font-heading text-3xl font-bold text-gradient-burgundy sm:text-4xl">
                    {stat.value}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-white/70 sm:text-sm">
                    {stat.label}
                  </div>
                </div>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
