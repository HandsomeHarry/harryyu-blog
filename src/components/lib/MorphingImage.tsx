// Adapted from Motion Primitives' MorphingDialog (motion-primitives.com), MIT.
// See CREDITS.md. Changed here: reduced to one image, built on <dialog> so the
// browser handles focus and Escape.
import { motion, MotionConfig } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

interface Props {
  thumb: string;
  full: string;
  alt: string;
  caption: string;
}

export default function MorphingImage({ thumb, full, alt, caption }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  return (
    <MotionConfig transition={{ type: "spring", bounce: 0.08, duration: 0.45 }} reducedMotion="user">
      <figure className="figure morph">
        <button type="button" onClick={() => setOpen(true)} aria-label={`Enlarge: ${caption}`}>
          {open ? <span className="morph-hole" /> : <motion.img layoutId={id} src={thumb} alt={alt} loading="lazy" />}
        </button>
        <figcaption>{caption}</figcaption>
      </figure>
      <dialog ref={dialog} className="morph-dialog" aria-label={caption} onClose={() => setOpen(false)} onClick={() => setOpen(false)}>
        {open && (
          <>
            <motion.img layoutId={id} src={full} alt={alt} />
            <p>{caption}</p>
            <button type="button">Close</button>
          </>
        )}
      </dialog>
    </MotionConfig>
  );
}
