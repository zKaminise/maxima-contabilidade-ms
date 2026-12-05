import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth/staff';
import { AdminHeader } from '../../_components/ui';
import { AccountForms } from './account-forms';

export const instant = false;
export const metadata: Metadata = { title: 'Minha conta' };

export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff();
  const mustSetPassword = (await searchParams)['definir-senha'] === '1';
  return (
    <>
      <AdminHeader title="Minha conta" description="Seu nome no painel e a senha de acesso." />
      <AccountForms name={staff.fullName === staff.email ? '' : staff.fullName} email={staff.email} role={staff.role} mustSetPassword={mustSetPassword} />
    </>
  );
}
