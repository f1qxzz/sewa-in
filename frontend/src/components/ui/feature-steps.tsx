"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

interface Feature {
  step: string
  title?: string
  content: string
  image: string
}

interface FeatureStepsProps {
  features: Feature[]
  className?: string
  title?: string
  subtitle?: string
  autoPlayInterval?: number
}

export function FeatureSteps({
  features,
  className,
  title = "How to get Started",
  subtitle,
  autoPlayInterval = 4000,
}: FeatureStepsProps) {
  const [currentFeature, setCurrentFeature] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      if (progress < 100) {
        setProgress((prev) => prev + 100 / (autoPlayInterval / 100))
      } else {
        setCurrentFeature((prev) => (prev + 1) % features.length)
        setProgress(0)
      }
    }, 100)
    return () => clearInterval(timer)
  }, [progress, features.length, autoPlayInterval])

  return (
    <div className={cn("py-16 lg:py-24", className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 lg:mb-16">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F5E6D8] text-[#8C5A36] text-xs font-semibold mb-4">CARA KERJA</span>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#3B2A1E] tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-[#7A6A5C] mt-3">{subtitle}</p>}
        </div>

        <div className="flex flex-col md:grid md:grid-cols-2 gap-10 md:gap-14 items-center">
          {/* Left: Steps List */}
          <div className="space-y-8 md:space-y-10 w-full">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="flex items-start gap-5 md:gap-8 cursor-pointer"
                initial={{ opacity: 0.3 }}
                animate={{ opacity: index === currentFeature ? 1 : 0.3 }}
                transition={{ duration: 0.4 }}
                onClick={() => { setCurrentFeature(index); setProgress(0) }}
              >
                {/* Number circle */}
                <motion.div
                  className={cn(
                    "relative shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center border-2 transition-all duration-300",
                    index === currentFeature
                      ? "bg-gradient-to-br from-[#A96F44] to-[#D6B477] border-[#A96F44] shadow-lg shadow-[#A96F44]/20 scale-110"
                      : "bg-white/80 border-[#D6B477]/30",
                  )}
                >
                  {index < currentFeature ? (
                    <Check className={cn("w-5 h-5", index < currentFeature ? "text-white" : "text-[#A96F44]")} />
                  ) : (
                    <span className={cn("text-base font-bold", index === currentFeature ? "text-white" : "text-[#7A6A5C]")}>{index + 1}</span>
                  )}
                </motion.div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className={cn(
                    "text-lg md:text-xl font-semibold transition-colors",
                    index === currentFeature ? "text-[#3B2A1E]" : "text-[#7A6A5C]"
                  )}>
                    {feature.title || feature.step}
                  </h3>
                  <p className={cn(
                    "text-sm md:text-base mt-1 leading-relaxed transition-colors",
                    index === currentFeature ? "text-[#3B2A1E]" : "text-[#7A6A5C]"
                  )}>
                    {feature.content}
                  </p>
                </div>

                {/* Progress indicator on active */}
                {index === currentFeature && (
                  <div className="hidden md:block w-16 h-1 rounded-full bg-[#F2ECB6]/50 overflow-hidden shrink-0 mt-5">
                    <motion.div
                      className="h-full bg-gradient-to-r from-[#A96F44] to-[#D6B477] rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Right: Image display */}
          <div className="relative w-full h-[300px] md:h-[450px] rounded-2xl overflow-hidden shadow-2xl bg-[#F5E6D8]">
            <AnimatePresence mode="wait">
              {features.map(
                (feature, index) =>
                  index === currentFeature && (
                    <motion.div
                      key={index}
                      className="absolute inset-0"
                      initial={{ y: 80, opacity: 0, rotateX: -10 }}
                      animate={{ y: 0, opacity: 1, rotateX: 0 }}
                      exit={{ y: -80, opacity: 0, rotateX: 10 }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                    >
                      <img
                        src={feature.image}
                        alt={feature.step}
                        className="w-full h-full object-cover"
                      />
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-white/60 via-transparent to-transparent" />
                    </motion.div>
                  ),
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
