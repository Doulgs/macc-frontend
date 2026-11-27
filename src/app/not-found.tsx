import Link from "next/link";

export default function NotFound() {
  return (
    <main className="center-screen grid min-h-svh place-content-center justify-items-center gap-4 bg-background p-5 text-center [&_h1]:max-w-[28ch] [&_h1]:text-2xl [&_h1]:font-semibold [&_small]:text-muted-foreground [&_.skeleton-stack]:w-[min(68vw,340px)]">
      <h1>Página não encontrada</h1>
      <Link href="/dashboard">Voltar ao painel</Link>
    </main>
  );
}
