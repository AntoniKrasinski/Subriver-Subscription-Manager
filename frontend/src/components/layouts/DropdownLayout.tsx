import React from "react";

const DropdownLayout = ({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  className: string;
}) => {
  return (
    <>
      <div onClick={onClick} className="fixed inset-0 z-40" />
      <div
        className={`absolute top-full z-40 mt-2 max-h-[60dvh] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-border bg-surface text-left text-sm text-text-muted shadow-xl ${className}`}
      >
        {children}
      </div>
    </>
  );
};

export default DropdownLayout;
