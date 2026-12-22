"use client";

/** Shown when a page can't load, most often because the database is not running. */
export default function ErrorPage() {
  return (
    <section className="px-4 py-24">
      <div className="card mx-auto flex max-w-md flex-col items-center gap-5 p-8 text-center">
        <h1 className="font-display text-3xl">The page didn&apos;t load</h1>
        <p>Something went wrong on our side. Please try again in a moment.</p>
        <button
          type="button"
          onClick={() => location.reload()}
          className="btn btn-primary"
        >
          Try again
        </button>
      </div>
    </section>
  );
}
