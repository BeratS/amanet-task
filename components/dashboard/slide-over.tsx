import type { ReactNode } from "react";

type SlideOverProps = {
  open: boolean;
  onClose: () => void;
  side: "left" | "right";
  label: string;
  zIndexClassName: "z-50" | "z-[80]";
  panelClassName: string;
  children: ReactNode;
};

export function SlideOver({
  open,
  onClose,
  side,
  label,
  zIndexClassName,
  panelClassName,
  children,
}: SlideOverProps) {
  const closedTransform = side === "left" ? "-translate-x-full" : "translate-x-full";

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 overflow-hidden ${zIndexClassName} ${
        open ? "" : "pointer-events-none"
      }`}
    >
      <button
        type="button"
        disabled={!open}
        aria-label={`Close ${label}`}
        onClick={onClose}
        className={`cursor-pointer disabled:cursor-not-allowed absolute inset-0 bg-slate-950/35 backdrop-blur-[2px] transition-opacity duration-300 motion-reduce:transition-none ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal={open}
        aria-hidden={!open}
        inert={!open}
        aria-label={label}
        className={`absolute transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none ${
          open ? "visible translate-x-0" : `invisible ${closedTransform}`
        } ${panelClassName}`}
      >
        {children}
      </aside>
    </div>
  );
}
