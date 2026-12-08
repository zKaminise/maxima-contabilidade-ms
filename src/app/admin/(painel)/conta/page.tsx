import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth/staff';
import { AdminHeader } from '../../_components/ui';
import { AccountForms } from './account-forms';

export const instant = false;
export const metadata: Metadata = { title: 'Minha conta' };

export default async function AccountPage() {
  const staff = await requireStaff();
  return (
    <>
      <AdminHeader title="Minha conta" description="Seu nome no painel e os dados do seu acesso." />
      <AccountForms name={staff.fullName === staff.email ? '' : staff.fullName} email={staff.email} role={staff.role} />
    </>
  );
}
