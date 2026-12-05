import { AdminNav } from '../_components/admin-nav';
import { requireStaff } from '@/lib/auth/staff';
import { signOutAction } from '../auth-actions';

export const instant = false;

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  return (
    <div className="min-h-dvh bg-[#f6f7f9] lg:grid lg:grid-cols-[16rem_1fr]">
      <AdminNav
        role={staff.role}
        name={staff.fullName}
        email={staff.email}
        signOut={signOutAction}
      />
      <div className="min-w-0">
        <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
