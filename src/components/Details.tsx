"use client";

import { useRef, type ReactNode } from "react";
import { Plus, X } from "lucide-react";

export function Details({
  label,
  title,
  children,
  variant = "",
  buttonClass = "line-link",
  accessibleLabel,
}: {
  label: ReactNode;
  title: string;
  children: ReactNode;
  variant?: string;
  buttonClass?: string;
  accessibleLabel?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={buttonClass}
        aria-label={accessibleLabel}
        onClick={() => dialog.current?.showModal()}
      >
        {label} <Plus aria-hidden />
      </button>
      <dialog
        className={"modal " + variant}
        ref={dialog}
        aria-label={title}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const box = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom
          )
            e.currentTarget.close();
        }}
      >
        <button type="button" aria-label={"Close " + title} onClick={() => dialog.current?.close()}>
          <X aria-hidden />
        </button>
        {children}
      </dialog>
    </>
  );
}
