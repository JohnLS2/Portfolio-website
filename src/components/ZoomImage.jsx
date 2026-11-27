import { Dialog } from '@base-ui/react/dialog';

// A screenshot that opens full size when clicked. Base UI handles focus, Escape and labelling.
// `thumb` is an optional small copy shown in the card; the full image only loads in the lightbox.
export default function ZoomImage({ src, thumb, alt, title, className, imgClassName }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className={`zoom-trigger ${className || ''}`} aria-label={`Enlarge screenshot: ${title}`}>
        <img src={thumb || src} alt={alt} loading="lazy" decoding="async" className={imgClassName} />
        <span className="zoom-trigger__hint" aria-hidden="true">Enlarge</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="lightbox__backdrop" />
        <Dialog.Popup className="lightbox">
          <div className="lightbox__bar">
            <Dialog.Title className="lightbox__title">{title}</Dialog.Title>
            <Dialog.Close className="btn lightbox__close">Close</Dialog.Close>
          </div>
          <img src={src} alt={alt} className="lightbox__img" />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
