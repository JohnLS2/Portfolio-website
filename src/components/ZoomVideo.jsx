import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { Dialog } from '@base-ui/react/dialog';

// A silent looping preview that opens the full video (with sound and controls) when clicked.
// The preview only plays while on screen; with reduced motion it stays on the poster frame.
export default function ZoomVideo({ video, title, className }) {
  const ref = useRef(null);
  const visible = useInView(ref, { margin: '-80px' });
  const reduce = useReducedMotion();

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (visible && !reduce) v.play().catch(() => {}); // autoplay can be refused (e.g. data saver): the poster stays
    else v.pause();
  }, [visible, reduce]);

  return (
    <Dialog.Root>
      <Dialog.Trigger className={`zoom-trigger ${className || ''}`} aria-label={`Play video: ${title}`}>
        <video
          ref={ref}
          src={video.preview}
          poster={video.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
        />
        <span className="zoom-trigger__hint" aria-hidden="true">Watch with sound</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="lightbox__backdrop" />
        <Dialog.Popup className="lightbox">
          <div className="lightbox__bar">
            <Dialog.Title className="lightbox__title">{title}</Dialog.Title>
            <Dialog.Close className="btn lightbox__close">Close</Dialog.Close>
          </div>
          {/* Opened by a click, so the browser lets it start with sound. */}
          <video className="lightbox__img" src={video.src} poster={video.poster} controls autoPlay playsInline />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
