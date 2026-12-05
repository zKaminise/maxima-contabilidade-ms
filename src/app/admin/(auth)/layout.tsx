import Image from 'next/image';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" aria-label="Ir para o site">
            <Image src="/images/marca/logo-horizontal.png" alt="Máxima Assessoria Contábil" width={270} height={60} className="h-10 w-auto" priority />
          </Link>
          <div className="mt-12">{children}</div>
        </div>
      </div>
      <div aria-hidden className="relative hidden bg-lilac lg:block">
        <Image src="/images/equipe/equipe-recepcao.webp" alt="" fill sizes="50vw" className="object-cover" />
      </div>
    </main>
  );
}
