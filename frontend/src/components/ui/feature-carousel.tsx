import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HeroProps extends React.HTMLAttributes<HTMLDivElement> {
  title: React.ReactNode;
  subtitle: string;
  images: { src: string; alt: string; }[];
  onGetStarted?: () => void;
  onViewDemo?: () => void;
}

export const HeroSection = React.forwardRef<HTMLDivElement, HeroProps>(
  ({ title, subtitle, images, onGetStarted, onViewDemo, className, ...props }, ref) => {
    const [currentIndex, setCurrentIndex] = React.useState(Math.floor(images.length / 2));
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
      setMounted(true);
    }, []);

    const handleNext = React.useCallback(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, [images.length]);

    const handlePrev = () => {
      setCurrentIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
    };

    React.useEffect(() => {
      const timer = setInterval(handleNext, 5000);
      return () => clearInterval(timer);
    }, [handleNext]);

    return (
      <div
        ref={ref}
        className={cn(
          'relative w-full min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-[#2A1F18] via-[#3B2A1E] to-[#4A3528]',
          className
        )}
        {...props}
      >
        {/* Animated gradient orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-[#D6B477]/20 blur-[120px] animate-pulse" style={{ animationDuration: '6s' }} />
          <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-[#A96F44]/20 blur-[100px] animate-pulse" style={{ animationDuration: '8s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-[#F2ECB6]/15 blur-[150px] animate-pulse" style={{ animationDuration: '10s' }} />
        </div>

        {/* Subtle grid overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }} />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* ─── Left: Text Content ─── */}
            <div className={cn(
              'space-y-8 transition-all duration-700',
              mounted ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            )}>
              {/* Badge */}
              <div className={cn(
                'transition-all duration-500 delay-100',
                mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              )}>
                {title}
              </div>

              {/* Subtitle */}
              <p className={cn(
                'text-lg sm:text-xl text-[#F5E6D8]/90 leading-relaxed max-w-xl transition-all duration-500 delay-200',
                mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              )}>
                {subtitle}
              </p>

              {/* CTA Buttons */}
              <div className={cn(
                'flex flex-wrap gap-4 transition-all duration-500 delay-300',
                mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              )}>
                <button onClick={onGetStarted} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white text-sm font-semibold hover:from-[#8C5A36] hover:to-[#B89450] transition-all shadow-xl shadow-[#A96F44]/30 hover:shadow-2xl hover:shadow-[#A96F44]/40 hover:-translate-y-0.5">
                  Mulai Sekarang <ChevronRight className="w-4 h-4" />
                </button>
                <button onClick={onViewDemo} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-white text-sm font-semibold hover:bg-white/20 transition-all hover:-translate-y-0.5">
                  Lihat Demo <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Trust badges */}
              <div className={cn(
                'flex flex-wrap items-center gap-6 transition-all duration-500 delay-[400ms]',
                mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              )}>
                {['Gratis 14 Hari', 'Tanpa Kartu Kredit', 'Dukungan 24 Jam'].map((item, i) => (
                  <div key={item} className="flex items-center gap-2 text-[#D6C490] text-sm">
                    <svg className="w-4 h-4 text-[#D6B477] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* ─── Right: 3D Carousel ─── */}
            <div className={cn(
              'relative h-[400px] md:h-[500px] flex items-center justify-center transition-all duration-700 delay-300',
              mounted ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
            )}>
              <div className="relative w-full h-full flex items-center justify-center [perspective:1200px]">
                {images.map((image, index) => {
                  const offset = index - currentIndex;
                  const total = images.length;
                  let pos = (offset + total) % total;
                  if (pos > Math.floor(total / 2)) pos = pos - total;

                  const isCenter = pos === 0;
                  const isAdjacent = Math.abs(pos) === 1;

                  return (
                    <div
                      key={index}
                      className={cn(
                        'absolute w-52 h-[350px] md:w-72 md:h-[450px] transition-all duration-700 ease-out',
                        'flex items-center justify-center'
                      )}
                      style={{
                        transform: `
                          translateX(${(pos) * 50}%)
                          translateY(${isCenter ? '-10px' : '0px'})
                          scale(${isCenter ? 1 : isAdjacent ? 0.85 : 0.65})
                          rotateY(${(pos) * -15}deg)
                        `,
                        zIndex: isCenter ? 10 : isAdjacent ? 5 : 1,
                        opacity: isCenter ? 1 : isAdjacent ? 0.5 : 0,
                        filter: isCenter ? 'blur(0px) brightness(1)' : 'blur(6px) brightness(0.5)',
                        visibility: Math.abs(pos) > 2 ? 'hidden' : 'visible',
                      }}
                    >
                      <div className={cn(
                        'relative w-full h-full rounded-2xl overflow-hidden shadow-2xl',
                        'border border-white/10',
                        isCenter && 'shadow-[#A96F44]/20'
                      )}>
                        <img
                          src={image.src}
                          alt={image.alt}
                          className="object-cover w-full h-full"
                        />
                        {/* Gradient overlay on edges */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Navigation */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full h-12 w-12 z-20 bg-white/10 backdrop-blur-md border border-white/10 text-white hover:bg-white/20 hover:text-white"
                onClick={handlePrev}
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full h-12 w-12 z-20 bg-white/10 backdrop-blur-md border border-white/10 text-white hover:bg-white/20 hover:text-white"
                onClick={handleNext}
              >
                <ChevronRight className="h-5 w-5" />
              </Button>

              {/* Dots indicator */}
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentIndex(i)}
                    className={cn(
                      'rounded-full transition-all duration-300',
                      i === currentIndex
                        ? 'w-6 h-1.5 bg-[#D6B477]'
                        : 'w-1.5 h-1.5 bg-white/30 hover:bg-white/50'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#3B2A1E] via-[#3B2A1E]/60 to-transparent pointer-events-none" />
      </div>
    );
  }
);

HeroSection.displayName = 'HeroSection';
