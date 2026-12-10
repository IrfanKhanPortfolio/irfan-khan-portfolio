"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import Icon from "@/components/Icon";
import type { Resume, SiteConfig } from "@/lib/types";

export default function ResumeModal({ open, onClose, resume, config }: { open: boolean; onClose: () => void; resume: Resume | null; config: SiteConfig }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const f = config.floppy;
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={f.modalTitle}
        >
          <motion.div
            className="glass flex h-[92vh] w-full max-w-4xl flex-col overflow-hidden !bg-[rgba(8,11,18,0.82)]"
            initial={{ y: 40, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.97, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center gap-3 border-b border-[var(--glass-border)] px-4 py-3 sm:px-6">
              <div className="min-w-0 flex-1">
                <h2 className="font-display truncate text-xl uppercase tracking-wide">{f.modalTitle}</h2>
                <p className="truncate text-xs text-[var(--c-muted)]">{resume ? resume.title : f.modalText}</p>
              </div>
              {resume && (
                <>
                  <a className="btn" style={{ borderRadius: "var(--btn-radius)" }} href={resume.file_url} download target="_blank" rel="noopener noreferrer">
                    <Icon name="download" size={16} /> Download Resume
                  </a>
                  <a className="btn btn-ghost" style={{ borderRadius: "var(--btn-radius)" }} href={resume.file_url} target="_blank" rel="noopener noreferrer">
                    <Icon name="external" size={16} /> View Full Resume
                  </a>
                </>
              )}
              <button type="button" onClick={onClose} aria-label="Close resume preview" className="btn btn-ghost !px-3" style={{ borderRadius: "var(--btn-radius)" }}>
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="min-h-0 flex-1 bg-black/30">
              {resume ? (
                <object data={`${resume.file_url}#toolbar=0&navpanes=0`} type="application/pdf" className="h-full w-full" aria-label="Resume PDF preview">
                  <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                    <p className="text-[var(--c-muted)]">Your browser can&apos;t preview PDFs inline. Use the buttons above to open or download the resume.</p>
                  </div>
                </object>
              ) : (
                <div className="flex h-full items-center justify-center p-8 text-center text-[var(--c-muted)]">No resume has been published yet. Please check back soon.</div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
