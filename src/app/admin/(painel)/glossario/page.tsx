import type { Metadata } from 'next';
import { AdminHeader } from '../../_components/ui';
import { ContentList } from '../_content/content-list';
import { NewContentButton } from '../_content/new-content-form';

export const instant = false;
export const metadata: Metadata = { title: 'Glossário' };

export default async function AdminGlossaryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <AdminHeader
        title="Glossário"
        description="Termos contábeis do glossário A–Z. Filtre por letra ou busque pelo nome do termo."
        actions={<NewContentButton kind="glossary_term" />}
      />
      <ContentList kind="glossary_term" searchParams={await searchParams} />
    </>
  );
}
