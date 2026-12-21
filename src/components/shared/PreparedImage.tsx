import { displayImage, legacyVariants } from "@/lib/image-delivery";
import { portfolioThumbnail } from "@/lib/portfolio-media";
import Image, { type ImageProps } from 'next/image';
import type { MediaResult, MediaVariant } from '@/lib/media/types';

type Props = Omit<ImageProps, 'src'> & { src: string; media?: MediaResult | null };

/** Ready derivatives are already resized and compressed. Serve them directly
 * from R2, preserving the original CMS URL for matching captions and edits. */
export default function PreparedImage(props: Props) {
  const { media, src } = props;
  const legacy = legacyVariants(src);
  const thumbnail = portfolioThumbnail(src);
  if (legacy.length) {
    const { media: _unused, ...photo } = props;
    void _unused;
    const eager = props.priority || props.preload || props.loading === "eager";
    return <picture>
      <source type="image/webp" srcSet={legacy.map(v => v.url + " " + v.width + "w").join(", ")}
        sizes={props.sizes || (props.width ? props.width + "px" : "100vw")} />
      <Image {...photo} alt={props.alt} src={legacy.at(-1)!.url} unoptimized
        priority={false} preload={false} loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : props.fetchPriority} />
    </picture>;
  }
  if (thumbnail) {
    const { media: _unused, ...photo } = props;
    void _unused;
    return <picture>
      <source type="image/webp" srcSet={thumbnail+" 550w, "+src+" 1600w"} sizes={props.sizes || "100vw"}/>
      <Image {...photo} alt={props.alt} priority={false} loading={props.priority?"eager":"lazy"}
        fetchPriority={props.priority?"high":"auto"} unoptimized src={thumbnail} />
    </picture>;
  }
  if (!media || media.url !== src) {
    const { media: _media, ...legacy } = props;
    void _media;
    return <Image {...legacy} src={displayImage(src)} alt={props.alt} unoptimized />;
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
    return <Image {...legacy} src={displayImage(src)} alt={props.alt} unoptimized />;
  }
  const fallback = media.variants.find(variant => variant.role === 'fallback') ?? largest;
  const eager = props.preload || props.priority || props.loading === 'eager';
  const style = props.fill
    ? { position: 'absolute' as const, inset: 0, width: '100%', height: '100%', ...props.style }
    : props.style;
  return (
    <picture>
      <source type="image/webp" srcSet={variants.map(variant => `${displayImage(variant.url)} ${variant.width}w`).join(', ')} sizes={props.sizes ?? '100vw'} />
      {/* Prepared assets bypass a second runtime image transformation. */}
      <img src={displayImage(fallback.url)} alt={props.alt} width={props.fill ? fallback.width : props.width}
        height={props.fill ? fallback.height : props.height} style={style} className={props.className}
        loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : 'auto'}
        onLoad={props.onLoad} onError={props.onError} onClick={props.onClick} title={props.title} id={props.id} />
    </picture>
  );
}
