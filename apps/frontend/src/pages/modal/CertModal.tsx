import { useEffect } from 'react';
import type { PortfolioData } from '../../../../../packages/shared/types/portfolio';
import Icon from '../../components/icon';
import { assetUrl } from '../../utils/assetUrl';

export type Cert = PortfolioData['certifications']['items'][number];

interface CertModalProps {
  cert: Cert;
  onClose: () => void;
}

export default function CertModal({ cert, onClose }: CertModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden'; // stop the page scrolling behind the modal
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!cert.image) return null;

  const src = assetUrl(cert.image);
  console.log(src);
  const isPdf = cert.image.toLowerCase().endsWith('.pdf');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={cert.name}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-full w-full max-w-3xl overflow-auto rounded-md bg-paper p-4 shadow-xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 rounded-full bg-paper/90 p-1.5 hover:text-accent"
        >
          <Icon name="X" className="h-5 w-5" />
        </button>
        <h3 className="pr-10 font-display text-lg font-bold">{cert.name}</h3>
        <p className="mb-3 text-sm text-muted">{cert.issuer}, {cert.year}</p>

        {isPdf ? (
          <>
            <iframe
              src={src}
              title={`${cert.name} certificate`}
              className="h-[70vh] w-full rounded-sm border border-rule"
            />
            {/* Fallback: many mobile browsers can't render PDFs inside an iframe */}
            <a
              href={src}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-sm font-semibold text-accent underline underline-offset-4"
            >
              Open PDF in new tab
            </a>
          </>
        ) : (
          <img src={src} alt={`${cert.name} certificate`} className="w-full rounded-sm border border-rule" />
        )}
      </div>
    </div>
  );
}