import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24">
      <p className="eyebrow">404</p>
      <h1 className="mt-2">No such record</h1>
      <p className="mt-4"><Link href="/" className="underline underline-offset-4">Return to the Gazette</Link></p>
    </div>
  );
}
