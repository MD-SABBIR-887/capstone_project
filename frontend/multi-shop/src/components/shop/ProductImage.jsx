import Icon from '../ui/Icon';

/** The product picture, or a drawn placeholder when the seller has not uploaded one. */
export default function ProductImage({ src, alt, ratio = '4 / 3', iconSize = 64, className = '' }) {
  return (
    <div className={`product-image ${className}`} style={{ aspectRatio: ratio }}>
      {src ? <img src={src} alt={alt} loading="lazy" /> : <Icon name="bag" size={iconSize} strokeWidth={1.2} />}
    </div>
  );
}
