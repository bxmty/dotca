export default function Loading() {
  // Full height keeps the footer below the fold until the page is in
  return (
    <div className="mx-auto min-h-screen max-w-[1120px] px-4 py-16 md:px-7">
      <p role="status" className="m-0 font-mono text-label text-muted">
        Loading…
      </p>
    </div>
  );
}
