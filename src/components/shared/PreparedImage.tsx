import Image, { type ImageProps } from 'next/image';
import type { MediaResult, MediaVariant } from '@/lib/media/types';

type Props = Omit<ImageProps, 'src'> & { src: string; media?: MediaResult | null };

/** Ready derivatives are already resized and compressed. Serve them directly
 * from R2; legacy CMS images retain the existing Next.js optimization path. */
export default function PreparedImage(props: Props) {
  const { media, src } = props;
  if (!media || media.url !== src) {
    const { media: _media, ...legacy } = props;
    void _media;
    return <Image {...legacy} />;
  }
  const widths = new Map<number, MediaVariant>();
  for (const variant of media.variants) {
    if (variant.role !== 'image' || variant.format !== 'webp' || variant.width <= 0 || variant.height <= 0) continue;
    const existing = widths.get(variant.width);
    if (!existing || variant.bytes < existing.bytes) widths.set(variant.width, variant);
  }
  const variants = [...widths.values()].sort((a, b) => a.width - b.width);
  const largest = variants.at(-1);
  if (!largest) {
    const { media: _media, ...legacy } = props;
    void _media;
    return <Image {...legacy} />;
  }
  const fallback = media.variants.find(variant => variant.role === 'fallback') ?? largest;
  const eager = props.preload || props.priority || props.loading === 'eager';
  const style = props.fill
    ? { position: 'absolute' as const, inset: 0, width: '100%', height: '100%', ...props.style }
    : props.style;
  return (
    <picture>
      <source type="image/webp" srcSet={variants.map(variant => `${variant.url} ${variant.width}w`).join(', ')} sizes={props.sizes ?? '100vw'} />
      {/* Prepared assets bypass a second runtime image transformation. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={fallback.url} alt={props.alt} width={props.fill ? fallback.width : props.width}
        height={props.fill ? fallback.height : props.height} style={style} className={props.className}
        loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : 'auto'}
        onLoad={props.onLoad} onError={props.onError} onClick={props.onClick} title={props.title} id={props.id} />
    </picture>
  );
}
