// src/components/virtualization/VirtualizedList.tsx
import * as React from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

export interface VirtualizedListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Tamaño estimado (px) de cada fila. */
  estimateSize?: (index: number) => number;
  /** Elementos extra fuera de vista. */
  overscan?: number;
  /** Altura del contenedor (px) para permitir el scroll. */
  containerHeight?: number;
  /** Para claves estables por item (mejor que el index). */
  itemKey?: (item: T, index: number) => React.Key;
  className?: string;
  style?: React.CSSProperties;
}

export function VirtualizedList<T>({
  items,
  renderItem,
  estimateSize = () => 50,
  overscan = 5,
  containerHeight = 384, // ~ h-96
  itemKey,
  className,
  style,
}: VirtualizedListProps<T>) {
  const parentRef = React.useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize,
    overscan,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const totalSize = virtualizer.getTotalSize();

  return (
    <div
      ref={parentRef}
      className={className}
      style={{
        height: containerHeight,
        overflow: 'auto',
        contain: 'strict', // 👈 optimiza el rendering del contenedor
        ...style,
      }}
    >
      <div
        style={{
          height: totalSize,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualItems.map((vi) => {
          const index = vi.index;
          const item = items[index];
          return (
            <div
              key={itemKey ? itemKey(item, index) : index}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: vi.size,
                transform: `translateY(${vi.start}px)`,
              }}
            >
              {renderItem(item, index)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
