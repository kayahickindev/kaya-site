export function Footer() {
  return (
    <footer className="muted border-t border-[var(--line)] py-5 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.14em]">
        © {new Date().getFullYear()} Kaya Hickin
      </p>
    </footer>
  );
}
