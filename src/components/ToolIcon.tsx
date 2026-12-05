import React from "react";
const shapes: Record<string, React.ReactNode> = {
  "‹": (
    <>
      <path d="m16 6-9 8 9 7 1-5 6 1-1-8-6 3Z" fill="#c38d70" />
      <path d="m10 14 5-4" stroke="#eed5a5" />
    </>
  ),
  "↺": (
    <>
      <path
        d="M8 10a8 8 0 1 1-1 8"
        fill="none"
        stroke="#8d9d82"
        strokeWidth="4"
      />
      <path d="m4 5 1 9 9-3Z" fill="#9caa89" />
    </>
  ),
  "✧": (
    <>
      <path d="M9 17c1-3-3-4-3-8a7 7 0 0 1 14 0c0 4-4 6-4 8z" fill="#e9c178" />
      <path d="m10 10 3 3 3-3m-3 3v4" fill="none" />
      <path d="m9 18 7-1-1 4-4 1Z" fill="#a29677" />
      <path d="M9 8q0-3 3-3" stroke="#fff1c5" fill="none" />
    </>
  ),
  "⚙": (
    <>
      <path
        d="m11 3 4 0 1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3l-2-2 2-4 3 1 3-1Z"
        fill="#a8af94"
      />
      <circle cx="13" cy="13.5" r="4" fill="#e3cb9f" />
      <circle cx="12" cy="12.5" r="1" fill="#fff0c5" stroke="none" />
    </>
  ),
};
export default function ToolIcon({ icon }: { icon: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 27 27"
      width="22"
      height="22"
      stroke="#725b46"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes[icon]}
    </svg>
  );
}
