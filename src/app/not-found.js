import Link from 'next/link';
import { IconArrowRight } from '@/components/Icons';

export default function NotFound() {
  return (
    <div className="container section-pad narrow-container">
      <div className="surface-card centered-card">
        <span className="eyebrow">Error 404</span>
        <h1 className="display-md" style={{ marginBottom: '12px' }}>
          This page flew the coop.
        </h1>
        <p className="muted-copy" style={{ marginBottom: '26px' }}>
          The page you are looking for does not exist or may have been moved. Let us take you back to fresh farm eggs.
        </p>
        <div className="btn-row-center">
          <Link href="/" className="btn-primary">
            Return to Farm Home <IconArrowRight size={16} />
          </Link>
          <Link href="/shop" className="btn-outline">
            Shop Fresh Egg Packs
          </Link>
        </div>
      </div>
    </div>
  );
}
