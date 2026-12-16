import { useState } from 'react';
import { Church } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Santuário da Fé',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#132E47] via-[#1E4569] to-[#3B86B8] text-[#F8F5EE] p-6 text-center ${className}`}
      >
        <Church className="w-8 h-8 opacity-80 mb-2" aria-hidden="true" />
        <span className="font-display text-sm font-medium opacity-90">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
