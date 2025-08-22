// components/ui/OptimizedImage.tsx

import { useState, useEffect, useRef, type ImgHTMLAttributes } from 'react';
import { Skeleton } from './../Skeleton/Skeleton';

interface OptimizedImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
}

export function OptimizedImage({ 
  src, 
  alt, 
  width, 
  height, 
  priority = false,
  ...props 
}: OptimizedImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    const handleLoad = () => setIsLoading(false);
    const handleError = () => {
      setIsLoading(false);
      setError(true);
    };

    img.addEventListener('load', handleLoad);
    img.addEventListener('error', handleError);

    // Si la imagen ya está en caché, los eventos no se disparan.
    // Verificamos si ya está completa para evitar que el esqueleto se quede para siempre.
    if (img.complete) {
        handleLoad();
    }

    return () => {
      img.removeEventListener('load', handleLoad);
      img.removeEventListener('error', handleError);
    };
  }, [src]);

  if (error) {
    return (
      <div 
        className="bg-gray-200 flex items-center justify-center"
        style={{ width, height }} // Corregido: sintaxis de estilo
      >
        <span className="text-gray-500">Error al cargar la imagen</span>
      </div>
    );
  }

  return (
    <div className="relative" style={{ width, height }}> {/* Corregido: sintaxis de estilo */}
      {isLoading && (
        <Skeleton 
          className="absolute inset-0" 
          width={width} 
          height={height} 
        />
      )}
      
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`transition-opacity duration-300 ${
          isLoading ? 'opacity-0' : 'opacity-100'
        }`}
        {...props}
      />
    </div>
  );
}