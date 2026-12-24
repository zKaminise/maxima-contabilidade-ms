/**
 * Tipos do banco Supabase (schema public).
 *
 * Gerados a partir do projeto Supabase e condensados: `Insert`/`Update` são
 * derivados de `Row`. Para regenerar a versão completa após novas migrations:
 *   npx supabase gen types typescript --project-id <ref> --schema public > src/types/database.generated.ts
 * e atualize este arquivo (veja docs/database.md).
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AppRole = 'admin' | 'editor';
export type ContentStatus = 'draft' | 'published' | 'archived';
export type ContentKind = 'article' | 'glossary_term';

type Rel = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type Table<Row, Required extends keyof Row = never, Relationships extends Rel[] = []> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: Relationships;
};

export type ProfileRow = {
  id: string;
  full_name: string;
  role: AppRole | null;
  active: boolean;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type CategoryRow = {
  id: string;
  content_type: ContentKind;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type TagRow = { id: string; name: string; slug: string; created_at: string };

export type MediaAssetRow = {
  id: string;
  bucket: string;
  storage_path: string;
  public_url: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  alt_text: string;
  caption: string | null;
  source: string | null;
  license: string | null;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
};

type ReviewFields = {
  last_reviewed_at: string | null;
  next_review_at: string | null;
  reviewed_by: string | null;
  review_notes: string | null;
  review_pending: boolean;
};

type EditorialFields = {
  status: ContentStatus;
  featured: boolean;
  published_at: string | null;
  original_published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  original_url: string | null;
  version: number;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
  deleted_at: string | null;
  content_json: Json;
  content_text: string;
  reading_minutes: number;
};

export type ArticleRow = ReviewFields &
  EditorialFields & {
    id: string;
    title: string;
    subtitle: string | null;
    slug: string;
    excerpt: string;
    author_id: string | null;
    author_name: string | null;
    category_id: string | null;
    cover_image_id: string | null;
    cover_alt: string | null;
    share_image_id: string | null;
  };

export type GlossaryTermRow = ReviewFields &
  EditorialFields & {
    id: string;
    term: string;
    title: string;
    slug: string;
    alphabet_letter: string;
    short_definition: string;
    category_id: string | null;
    synonyms: string[];
    keywords: string[];
    term_normalized: string | null;
  };

export type ContentReferenceRow = {
  id: string;
  article_id: string | null;
  term_id: string | null;
  title: string;
  url: string | null;
  institution: string | null;
  accessed_at: string | null;
  published_at: string | null;
  sort_order: number;
  created_at: string;
};

export type ContentDraftRow = {
  id: string;
  article_id: string | null;
  term_id: string | null;
  data: Json;
  base_version: number;
  updated_by: string | null;
  updated_at: string;
};

export type ContentRevisionRow = {
  id: string;
  article_id: string | null;
  term_id: string | null;
  version: number;
  action: 'create' | 'publish' | 'update' | 'unpublish' | 'archive' | 'restore' | 'import';
  status: ContentStatus;
  snapshot: Json;
  note: string | null;
  created_by: string | null;
  created_at: string;
};

export type RedirectRow = {
  id: string;
  source_path: string;
  destination_path: string;
  status_code: number;
  active: boolean;
  origin: 'manual' | 'slug-change' | 'legacy';
  created_by: string | null;
  created_at: string;
};

export type SiteSettingRow = {
  key: string;
  value: Json;
  is_public: boolean;
  updated_by: string | null;
  updated_at: string;
};

export type UsefulLinkRow = {
  id: string;
  section: 'links-uteis' | 'certidoes' | 'conselhos';
  group_name: string;
  title: string;
  url: string;
  description: string | null;
  uf: string | null;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type FaqItemRow = {
  id: string;
  context: string;
  question: string;
  answer: string;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type AuditLogRow = {
  id: number;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Json;
  created_at: string;
};

export type BlogRobotSettingsRow = { id: boolean; enabled: boolean; auto_publish: boolean; daily_limit: number; updated_at: string; updated_by: string | null };

export type BlogRobotRunRow = {
  id: number;
  origin: 'agenda' | 'painel';
  started_at: string;
  finished_at: string | null;
  found: number;
  created: number;
  published: number;
  message: string | null;
  failed: boolean;
  input_tokens: number;
  output_tokens: number;
};

export type BlogSuggestionRow = {
  id: string;
  source_url: string;
  source_title: string;
  source_name: string;
  source_published_at: string | null;
  article_id: string | null;
  result: 'sugerido' | 'ignorado';
  note: string | null;
  created_at: string;
};

export type Database = {
  __InternalSupabase: { PostgrestVersion: '17.1' };
  public: {
    Tables: {
      profiles: Table<ProfileRow, 'id'>;
      categories: Table<CategoryRow, 'content_type' | 'name' | 'slug'>;
      tags: Table<TagRow, 'name' | 'slug'>;
      media_assets: Table<
        MediaAssetRow,
        'storage_path' | 'public_url' | 'file_name' | 'mime_type' | 'file_size'
      >;
      articles: Table<
        ArticleRow,
        'title' | 'slug',
        [
          { foreignKeyName: 'articles_category_id_fkey'; columns: ['category_id']; isOneToOne: false; referencedRelation: 'categories'; referencedColumns: ['id'] },
          { foreignKeyName: 'articles_cover_image_id_fkey'; columns: ['cover_image_id']; isOneToOne: false; referencedRelation: 'media_assets'; referencedColumns: ['id'] },
          { foreignKeyName: 'articles_share_image_id_fkey'; columns: ['share_image_id']; isOneToOne: false; referencedRelation: 'media_assets'; referencedColumns: ['id'] },
          { foreignKeyName: 'articles_author_id_fkey'; columns: ['author_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      >;
      article_tags: Table<
        { article_id: string; tag_id: string },
        'article_id' | 'tag_id',
        [
          { foreignKeyName: 'article_tags_article_id_fkey'; columns: ['article_id']; isOneToOne: false; referencedRelation: 'articles'; referencedColumns: ['id'] },
          { foreignKeyName: 'article_tags_tag_id_fkey'; columns: ['tag_id']; isOneToOne: false; referencedRelation: 'tags'; referencedColumns: ['id'] },
        ]
      >;
      glossary_terms: Table<
        GlossaryTermRow,
        'term' | 'title' | 'slug' | 'alphabet_letter',
        [
          { foreignKeyName: 'glossary_terms_category_id_fkey'; columns: ['category_id']; isOneToOne: false; referencedRelation: 'categories'; referencedColumns: ['id'] },
        ]
      >;
      glossary_related_terms: Table<
        { term_id: string; related_term_id: string },
        'term_id' | 'related_term_id',
        [
          { foreignKeyName: 'glossary_related_terms_term_id_fkey'; columns: ['term_id']; isOneToOne: false; referencedRelation: 'glossary_terms'; referencedColumns: ['id'] },
          { foreignKeyName: 'glossary_related_terms_related_term_id_fkey'; columns: ['related_term_id']; isOneToOne: false; referencedRelation: 'glossary_terms'; referencedColumns: ['id'] },
        ]
      >;
      article_glossary_relations: Table<
        { article_id: string; term_id: string },
        'article_id' | 'term_id',
        [
          { foreignKeyName: 'article_glossary_relations_article_id_fkey'; columns: ['article_id']; isOneToOne: false; referencedRelation: 'articles'; referencedColumns: ['id'] },
          { foreignKeyName: 'article_glossary_relations_term_id_fkey'; columns: ['term_id']; isOneToOne: false; referencedRelation: 'glossary_terms'; referencedColumns: ['id'] },
        ]
      >;
      content_references: Table<ContentReferenceRow, 'title'>;
      content_drafts: Table<ContentDraftRow, 'data' | 'base_version'>;
      content_revisions: Table<
        ContentRevisionRow,
        'version' | 'action' | 'status' | 'snapshot',
        [{ foreignKeyName: 'content_revisions_created_by_fkey'; columns: ['created_by']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] }]
      >;
      redirects: Table<RedirectRow, 'source_path' | 'destination_path'>;
      site_settings: Table<SiteSettingRow, 'key' | 'value'>;
      useful_links: Table<UsefulLinkRow, 'section' | 'group_name' | 'title' | 'url'>;
      faq_items: Table<FaqItemRow, 'question' | 'answer'>;
      audit_logs: Table<AuditLogRow, 'action' | 'entity_type'>;
      blog_robot_settings: Table<BlogRobotSettingsRow, never>;
      blog_robot_runs: Table<BlogRobotRunRow, 'origin'>;
      blog_suggestions: Table<
        BlogSuggestionRow,
        'source_url' | 'source_title' | 'source_name' | 'result',
        [{ foreignKeyName: 'blog_suggestions_article_id_fkey'; columns: ['article_id']; isOneToOne: false; referencedRelation: 'articles'; referencedColumns: ['id'] }]
      >;
    };
    Views: { [_ in never]: never };
    Functions: {
      admin_list_users: {
        Args: Record<PropertyKey, never>;
        Returns: {
          id: string;
          email: string;
          full_name: string;
          role: AppRole | null;
          active: boolean;
          last_sign_in_at: string | null;
          created_at: string;
        }[];
      };
      media_usage: {
        Args: { p_id: string };
        Returns: { kind: ContentKind; id: string; title: string; status: ContentStatus }[];
      };
      create_content: { Args: { p_kind: ContentKind; p_data: Json }; Returns: string };
      save_content: {
        Args: { p_kind: ContentKind; p_id: string; p_data: Json; p_expected_version: number };
        Returns: Json;
      };
      publish_content: {
        Args: {
          p_kind: ContentKind;
          p_id: string;
          p_data: Json;
          p_expected_version: number;
          p_publish_at?: string;
        };
        Returns: Json;
      };
      set_content_status: {
        Args: { p_kind: ContentKind; p_id: string; p_status: ContentStatus; p_expected_version: number };
        Returns: Json;
      };
      discard_content_draft: { Args: { p_kind: ContentKind; p_id: string }; Returns: undefined };
      restore_content_revision: { Args: { p_revision_id: string }; Returns: Json };
      soft_delete_content: { Args: { p_kind: ContentKind; p_id: string }; Returns: undefined };
      track_visit: { Args: { p_kind: string; p_detail: string }; Returns: undefined };
      site_visits_summary: { Args: { p_days: number }; Returns: Json };
      save_blog_robot: { Args: { p_enabled: boolean; p_auto_publish: boolean; p_daily_limit: number; p_secret_hash?: string }; Returns: undefined };
      approve_suggestion: { Args: { p_article_id: string }; Returns: undefined };
      deny_suggestion: { Args: { p_article_id: string }; Returns: undefined };
      blog_robot_connected: { Args: { p_secret: string }; Returns: boolean };
      blog_robot_start: { Args: { p_secret: string; p_origin: string }; Returns: Json };
      blog_robot_skip: { Args: { p_secret: string; p_items: Json }; Returns: undefined };
      blog_robot_save: { Args: { p_secret: string; p_source: Json; p_data: Json; p_note?: string }; Returns: Json };
      blog_robot_finish: { Args: { p_secret: string; p_run_id: number; p_result: Json }; Returns: undefined };
      search_glossary: {
        Args: {
          p_query?: string;
          p_letter?: string;
          p_category?: string;
          p_limit?: number;
          p_offset?: number;
        };
        Returns: {
          id: string;
          term: string;
          title: string;
          slug: string;
          alphabet_letter: string;
          short_definition: string;
          category_id: string | null;
          featured: boolean;
          updated_at: string;
          rank: number;
          total_count: number;
        }[];
      };
      glossary_letter_counts: { Args: Record<PropertyKey, never>; Returns: { letter: string; total: number }[] };
      search_articles: {
        Args: { p_query?: string; p_category?: string; p_tag?: string; p_limit?: number; p_offset?: number };
        Returns: { id: string; total_count: number }[];
      };
      review_state: { Args: { p_next_review: string | null; p_pending: boolean }; Returns: string };
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      current_app_role: { Args: Record<PropertyKey, never>; Returns: AppRole | null };
    };
    Enums: { app_role: AppRole; content_kind: ContentKind; content_status: ContentStatus };
    CompositeTypes: { [_ in never]: never };
  };
};
