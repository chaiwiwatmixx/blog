'use client';

/**
 * OptimizedImage Component
 * Wrapper สำหรับ Next.js Image พร้อม optimization features:
 * - Lazy loading สำหรับ below-the-fold images
 * - Blur placeholder ขณะโหลด
 * - Error handling พร้อม fallback
 * - Priority loading สำหรับ above-the-fold images
 */

import React, { useState, useCallback } from 'react';
import Image, { ImageProps } from 'next/image';
import { cn } from '@/lib/utils';

// URL ของ placeholder image เริ่มต้น
const DEFAULT_PLACEHOLDER = '/images/placeholder-article.jpg';

// ขนาด blur placeholder ขนาดเล็ก (base64 encoded)
const BLUR_DATA_URL = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBEQACEQA/ALUAHQ//2Q==';

/**
 * Props สำหรับ OptimizedImage
 */
export interface OptimizedImageProps extends Omit<ImageProps, 'onError'> {
  /** URL ของ placeholder image เมื่อโหลดไม่สำเร็จ */
  fallbackSrc?: string;
  /** ใช้ blur placeholder หรือไม่ */
  useBlurPlaceholder?: boolean;
  /** โหลดแบบ lazy (default: true) */
  lazy?: boolean;
  /** Callback เมื่อโหลดภาพสำเร็จ */
  onLoadComplete?: () => void;
  /** Callback เมื่อโหลดภาพล้มเหลว */
  onErrorComplete?: () => void;
}

/**
 * คอมโพเนนต์ OptimizedImage
 * ใช้แทน Image ปกติเพื่อ optimize performance
 */
export default function OptimizedImage({
  src,
  alt,
  fallbackSrc = DEFAULT_PLACEHOLDER,
  useBlurPlaceholder = true,
  lazy = true,
  className,
  priority = false,
  onLoadComplete,
  onErrorComplete,
  ...props
}: OptimizedImageProps) {
  // State สำหรับจัดการ error
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // กำหนด loading behavior
  // - ถ้า priority = true จะโหลดทันที
  // - ถ้า lazy = true จะโหลดเมื่อเลื่อนมาใกล้
  const loadingValue = priority ? undefined : (lazy ? 'lazy' : undefined);

  // กำหนด blur placeholder
  const blurProps = useBlurPlaceholder && !priority
    ? { placeholder: 'blur' as const, blurDataURL: BLUR_DATA_URL }
    : {};

  // Handler เมื่อโหลดสำเร็จ
  const handleLoad = useCallback(() => {
    setIsLoading(false);
    onLoadComplete?.();
  }, [onLoadComplete]);

  // Handler เมื่อโหลดล้มเหลว
  const handleError = useCallback(() => {
    setHasError(true);
    setIsLoading(false);
    onErrorComplete?.();
  }, [onErrorComplete]);

  // ถ้ามี error ให้ใช้ fallback
  const imageSrc = hasError ? fallbackSrc : src;

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <Image
        src={imageSrc}
        alt={alt}
        className={cn(
          'transition-opacity duration-300',
          isLoading ? 'opacity-0' : 'opacity-100'
        )}
        loading={loadingValue}
        priority={priority}
        onLoad={handleLoad}
        onError={handleError}
        {...blurProps}
        {...props}
      />
      
      {/* Loading skeleton - แสดงขณะรอโหลด */}
      {isLoading && !hasError && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse" />
      )}
    </div>
  );
}

/**
 * Hook สำหรับสร้าง blur placeholder จาก URL
 * ใช้สำหรับสร้าง blur placeholder แบบ dynamic
 */
export function useBlurPlaceholder(_imageUrl: string): string {
  // ใช้ default blur placeholder
  // ใน production อาจใช้ service อย่าง plaiceholder หรือ blurhash
  // _imageUrl จะถูกใช้ในอนาคตสำหรับสร้าง blur placeholder แบบ dynamic
  return BLUR_DATA_URL;
}

/**
 * ค่าคงที่สำหรับขนาดภาพที่ใช้บ่อย
 */
export const IMAGE_SIZES = {
  // ขนาดสำหรับการ์ดบทความ
  CARD: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  // ขนาดสำหรับ hero image
  HERO: '(max-width: 1024px) 100vw, 50vw',
  // ขนาดสำหรับ thumbnail
  THUMBNAIL: '160px',
  // ขนาดสำหรับ featured image ในบทความ
  FEATURED: '(max-width: 1024px) 100vw, 66vw',
  // ขนาดสำหรับ sidebar
  SIDEBAR: '300px',
} as const;
