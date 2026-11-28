import { API_PREFIX } from "@gym/api-contracts";

const apiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? `http://localhost:3001${API_PREFIX}`;

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-16 font-sans dark:bg-black">
      <main className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-10 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm font-medium tracking-wide text-zinc-500 uppercase">
          V1 workspace
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Gym Management Platform
        </h1>
        <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Web app for gym owners, admins, trainers, and members. Scope is frozen
          before feature work starts.
        </p>
        <dl className="mt-8 space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
          <div className="flex justify-between gap-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <dt>API</dt>
            <dd className="font-mono text-zinc-900 dark:text-zinc-100">
              {apiUrl}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <dt>Health</dt>
            <dd className="font-mono text-zinc-900 dark:text-zinc-100">
              http://localhost:3001/health
            </dd>
          </div>
        </dl>
      </main>
    </div>
  );
}
