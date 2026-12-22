import NextImage from 'next/image';

export default function SiteImage({ src, width = 1200, height = 800, sizes = '(max-width: 768px) 100vw, 50vw', ...props }) {
  const external = typeof src === 'string' && /^(https?:|data:|blob:)/i.test(src);
  const imageSrc = src || '/images/orange-yolk-egg.jpg';
  return <NextImage src={imageSrc} width={width} height={height} sizes={sizes} unoptimized={external || Boolean(props.onError)} {...props} />;
}

