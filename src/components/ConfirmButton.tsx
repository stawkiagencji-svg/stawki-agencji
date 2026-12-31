"use client";

/** Przycisk formularza z pytaniem przed nieodwracalną operacją. */
export default function ConfirmButton({ question, children, ...props }: { question: string } & React.ComponentProps<"button">) {
  return <button type="submit" {...props} onClick={(e) => { if (!window.confirm(question)) e.preventDefault(); }}>{children}</button>;
}
