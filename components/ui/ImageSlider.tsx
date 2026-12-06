'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ImageSliderProps {
  images: string[];
  alt: string;
  className?: string;
  showTitle?: boolean;
  title?: string;
}

export default function ImageSlider({ 
  images, 
  alt, 
  className = '',
  showTitle = false,
  title = ''
}: ImageSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Si une seule image, pas de slider
  if (images.length === 0) {
    return (
      <div className={`relative bg-gray-200 ${className}`}>
        <div className="flex items-center justify-center h-full text-gray-400">
          Aucune image
        </div>
      </div>
    );
  }

  if (images.length === 1) {
    return (
      <div className={`relative ${className}`}>
        <Image
          src={images[0]}
          alt={alt}
          fill
          className="object-cover"
        />
        {showTitle && title && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
            <h3 className="text-white text-sm font-semibold line-clamp-2">
              {title}
            </h3>
          </div>
        )}
      </div>
    );
  }

  // Autoplay toutes les 5 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [images.length]);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  return (
    <div className={`relative group ${className}`}>
      {/* Image actuelle */}
      <Image
        key={currentIndex}
        src={images[currentIndex]}
        alt={`${alt} - ${currentIndex + 1}`}
        fill
        className="object-cover"
      />

      {/* Titre en bas */}
      {showTitle && title && (
        <div className="absolute bottom-8 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
          <h3 className="text-white text-sm font-semibold line-clamp-2">
            {title}
          </h3>
        </div>
      )}

      {/* Flèches de navigation */}
      <button
        onClick={prevSlide}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow-lg transition-all opacity-0 group-hover:opacity-100"
        aria-label="Image précédente"
      >
        <ChevronLeft size={16} className="text-gray-800" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow-lg transition-all opacity-0 group-hover:opacity-100"
        aria-label="Image suivante"
      >
        <ChevronRight size={16} className="text-gray-800" />
      </button>

      {/* Indicateurs (dots) */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`transition-all rounded-full ${
              index === currentIndex
                ? 'w-6 h-2 bg-white'
                : 'w-2 h-2 bg-white/50 hover:bg-white/75'
            }`}
            aria-label={`Aller à l'image ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
