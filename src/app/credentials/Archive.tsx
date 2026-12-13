"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useSwipe } from "@/components/useSwipe";
import { credentialGroups } from "@/data/credentials";
import { artwork } from "./artwork";
import s from "./credentials.module.css";

const records = credentialGroups.flatMap((group) => group.items);
const wrap = (i: number) => (i + records.length) % records.length;

function RecordViewer({
  index,
  onSelect,
  onClose,
}: {
  index: number | null;
  onSelect: (index: number) => void;
  onClose: () => void;
}) {
  const viewer = useRef<HTMLDialogElement>(null);
  const paper = useRef<HTMLAnchorElement>(null);
  const verify = useRef<HTMLAnchorElement>(null);
  const restoreVerifyFocus = useRef(false);
  const item = index === null ? null : records[index];
  const art = item ? artwork[item.id] : null;
  const isOpen = index !== null;

  useLayoutEffect(() => {
    if (isOpen) viewer.current?.showModal();
  }, [isOpen]);

  useLayoutEffect(() => {
    if (restoreVerifyFocus.current) {
      (verify.current ?? paper.current)?.focus({ preventScroll: true });
      restoreVerifyFocus.current = false;
    }
  }, [index]);

  function select(next: number) {
    if (next === index) return;
    if (verify.current === document.activeElement) {
      // Move focus before hiding this caption, then restore it to the next
      // verification link when available. Otherwise keep it on the artwork.
      restoreVerifyFocus.current = true;
      paper.current?.focus({ preventScroll: true });
    }
    onSelect(next);
  }
  function move(by: number) {
    if (index !== null) select(wrap(index + by));
  }
  const swipe = useSwipe(move);

  return (
    <dialog
      ref={viewer}
      className={s.viewer}
      aria-labelledby={isOpen ? "record-name" : undefined}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) viewer.current?.close();
      }}
      onKeyDown={(event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        switch (event.key) {
          case "ArrowLeft":
            move(-1);
            break;
          case "ArrowRight":
            move(1);
            break;
          case "Home":
            select(0);
            break;
          case "End":
            select(records.length - 1);
            break;
          default:
            return;
        }
        event.preventDefault();
      }}
    >
      <div className={s.detail}>
        <button
          type="button"
          className={s.close}
          aria-label="Close viewer"
          onClick={() => viewer.current?.close()}
        >
          <X size={22} aria-hidden />
        </button>
        {item && art && (
          <a
            ref={paper}
            className={s.paper}
            href={art.src}
            aria-label={"Open full-size image of " + item.name}
            target="_blank"
            rel="noopener noreferrer"
            {...swipe}
          >
            <Image
              key={item.id}
              src={art}
              alt={item.name + ", issued to Kaya Hickin"}
              draggable={false}
              unoptimized
              loading="eager"
            />
          </a>
        )}
        <div className={s.caption} aria-live="polite" aria-atomic="true">
          {/* These are the actual viewer captions, including in server HTML. */}
          {records.map((record, i) => (
            <div key={record.id} data-record-caption={i} hidden={i !== index}>
              <p className={s.kind}>{record.kind}</p>
              <h2 id={i === index ? "record-name" : undefined}>{record.name}</h2>
              <p className={s.issuer}>{record.issuer}</p>
              <p className={s.date}>{record.earned}</p>
              <p className={s.description}>{record.description}</p>
              {record.verificationUrl && (
                <a
                  ref={i === index ? verify : undefined}
                  href={record.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Verify credential <ArrowUpRight size={16} aria-hidden />
                </a>
              )}
            </div>
          ))}
        </div>
        <div className={s.controls}>
          <button
            type="button"
            aria-label="Previous record"
            onClick={() => move(-1)}
          >
            <ArrowLeft size={20} aria-hidden />
          </button>
          <span>
            {index === null ? 0 : index + 1} / {records.length}
          </span>
          <button
            type="button"
            aria-label="Next record"
            onClick={() => move(1)}
          >
            <ArrowRight size={20} aria-hidden />
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default function Archive() {
  const [selection, setSelection] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function navigate(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const grid = event.currentTarget.closest("ul");
    if (!grid) return;
    const columns =
      getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const next = (
      {
        ArrowLeft: i - 1,
        ArrowRight: i + 1,
        ArrowUp: i - columns,
        ArrowDown: i + columns,
        Home: 0,
        End: records.length - 1,
      } as Record<string, number>
    )[event.key];
    if (next === undefined) return;
    event.preventDefault();
    grid.querySelectorAll("button")[wrap(next)].focus({ preventScroll: true });
  }

  return (
    <section className={s.archive} aria-label="Credential archive">
      <h1>
        Credentials<span>.</span>
      </h1>
      <ul className={s.gallery} aria-label="Certifications and training">
        {records.map((record, i) => (
          <li key={record.id} style={{ "--order": i } as CSSProperties}>
            <button
              type="button"
              aria-haspopup="dialog"
              data-credential={record.id}
              onKeyDown={(event) => navigate(event, i)}
              onClick={(event) => {
                trigger.current = event.currentTarget;
                setSelection(i);
              }}
            >
              <span className={s.mark} data-mark={record.mark}>
                <Image
                  src={"/logos/credentials/" + record.mark}
                  className={record.darkMark ? "dark:hidden" : undefined}
                  alt=""
                  width={96}
                  height={96}
                  unoptimized
                  loading="eager"
                  draggable={false}
                />
                {record.darkMark && (
                  <Image
                    src={"/logos/credentials/" + record.darkMark}
                    className="hidden dark:block"
                    alt=""
                    width={96}
                    height={96}
                    unoptimized
                    loading="eager"
                    draggable={false}
                  />
                )}
              </span>
              <span className={s.label}>
                <span>{record.shortName}</span>
                <span className={s.source}>
                  {record.shortIssuer ?? record.issuer}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <RecordViewer
        index={selection}
        onSelect={setSelection}
        onClose={() => {
          setSelection(null);
          trigger.current?.focus({ preventScroll: true });
        }}
      />
    </section>
  );
}
