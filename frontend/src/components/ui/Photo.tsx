import Image from "next/image";

interface PhotoProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  imgClassName?: string;
}

/** Cover-cropped photo in a positioned box, with a brand-coloured placeholder while loading. */
export function Photo({ src, alt, className = "", sizes = "100vw", priority, imgClassName = "" }: PhotoProps) {
  return (
    <div className={`relative overflow-hidden bg-cream ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${imgClassName}`} />
    </div>
  );
}
