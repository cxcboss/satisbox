import React from "react";
export default function MobileStageShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="stage relative isolate overflow-hidden">
      {children}
      <div className="grain" aria-hidden="true" />
    </main>
  );
}
