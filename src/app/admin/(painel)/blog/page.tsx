import type { Metadata } from 'next';
import { AdminHeader } from '../../_components/ui';
import { ContentList } from '../_content/content-list';
import { NewContentButton } from '../_content/new-content-form';

export const instant = false;
export const metadata: Metadata = { title: 'Blog' };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <AdminHeader
        title="Blog"
        description="Artigos publicados no site. Rascunhos e alterações só aparecem para os visitantes depois de publicados."
        actions={<NewContentButton kind="article" />}
      />
      <ContentList kind="article" searchParams={await searchParams} />
    </>
  );
}
