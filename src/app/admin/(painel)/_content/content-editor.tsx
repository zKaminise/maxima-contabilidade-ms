'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useTransition, type ReactNode } from 'react';
import { toast } from 'sonner';
import {
  Archive,
  CalendarClock,
  ChevronDown,
  Eye,
  ExternalLink,
  History,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import type { PickedMedia } from '@/components/admin/media-picker';
import { Modal } from '@/components/admin/modal';
import { RichText } from '@/components/content/rich-text';
import { RichTextEditor } from '@/components/editor/rich-text-editor';
import { composeReview, reviewSituation, reviewText, type ReviewSituation } from '@/lib/content/review';
import { sanitizeDoc } from '@/lib/content/sanitize';
import type { ReferenceInput } from '@/lib/content/schemas';
import { canonicalTermFromTitle, GLOSSARY_LETTERS, letterForTerm } from '@/lib/content/text';
import { toPlainJson, type Doc } from '@/lib/content/types';
import type { ContentKind, ContentStatus } from '@/types/database';
import { CoverInput } from './cover-input';
import {
  deleteContentAction,
  discardDraftAction,
  listRevisionsAction,
  publishContentAction,
  restoreRevisionAction,
  saveContentAction,
  searchTermsAction,
  setStatusAction,
  type RevisionItem,
} from './actions';
import { StatusBadge } from './status-badge';

export type EditorData = {
  // comuns
  title: string;
  slug: string;
  content_json: Doc;
  featured: boolean;
  last_reviewed_at: string;
  next_review_at: string;
  reviewed_by: string;
  review_notes: string;
  review_pending: boolean;
  seo_title: string;
  seo_description: string;
  references: ReferenceInput[];
  // artigo
  subtitle?: string;
  excerpt?: string;
  author_name?: string;
  category_id?: string;
  cover_image_id?: string;
  cover_alt?: string;
  // termo
  term?: string;
  alphabet_letter?: string;
  short_definition?: string;
  synonyms?: string[];
  keywords?: string[];
  related_term_ids?: string[];
};

export type EditorInitial = {
  id: string;
  kind: ContentKind;
  status: ContentStatus;
  version: number;
  hasPendingDraft: boolean;
  publishedAt: string | null;
  everPublished: boolean;
  data: EditorData;
  cover: PickedMedia | null;
  relatedTerms: { id: string; term: string }[];
};

type SaveState = 'saved' | 'dirty' | 'saving' | 'error' | 'conflict';

const AUTOSAVE_MS = 3000;

export function ContentEditor({
  initial,
  categories,
  isAdmin,
}: {
  initial: EditorInitial;
  categories: { id: string; name: string }[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const { kind, id } = initial;
  const isArticle = kind === 'article';
  const [data, setData] = useState<EditorData>(initial.data);
  const [status, setStatus] = useState<ContentStatus>(initial.status);
  const [publishedAt, setPublishedAt] = useState<string | null>(initial.publishedAt);
  const [hasPendingDraft, setHasPendingDraft] = useState(initial.hasPendingDraft);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cover, setCover] = useState<PickedMedia | null>(initial.cover);
  const [relatedTerms, setRelatedTerms] = useState(initial.relatedTerms);
  const [modal, setModal] = useState<null | 'preview' | 'history' | 'schedule' | 'delete'>(null);
  const [busy, startBusy] = useTransition();

  const versionRef = useRef(initial.version);
  const dataRef = useRef(data);
  const savingRef = useRef(false);
  const dirtyRef = useRef(false);
  useLayoutEffect(() => {
    dataRef.current = data;
  }, [data]);

  const update = useCallback(<K extends keyof EditorData>(key: K, value: EditorData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
    dirtyRef.current = true;
    setSaveState((s) => (s === 'conflict' ? s : 'dirty'));
  }, []);

  // O endereço (slug) é decidido no servidor a cada salvamento; aqui só acompanha o resultado.
  const applySlug = useCallback((slug: string) => setData((prev) => (prev.slug === slug ? prev : { ...prev, slug })), []);

  // Salvar ---------------------------------------------------------------
  const save = useCallback(async (): Promise<boolean> => {
    // Se já está salvando, o estado "dirty" dispara um novo salvamento em seguida.
    if (savingRef.current) return false;
    savingRef.current = true;
    dirtyRef.current = false;
    setSaveState('saving');
    const result = await saveContentAction(kind, id, toPlainJson(dataRef.current), versionRef.current);
    savingRef.current = false;
    if (result.ok) {
      versionRef.current = result.data.version;
      setHasPendingDraft(result.data.hasPendingDraft);
      applySlug(result.data.slug);
      setSavedAt(new Date());
      setError(null);
      setSaveState(dirtyRef.current ? 'dirty' : 'saved');
      return true;
    }
    dirtyRef.current = true;
    setError(result.error);
    setSaveState(result.code === 'conflict' ? 'conflict' : 'error');
    return false;
  }, [kind, id, applySlug]);

  // Autosave após alguns segundos sem digitar.
  useEffect(() => {
    if (saveState !== 'dirty') return;
    const t = setTimeout(() => void save(), AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [data, saveState, save]);

  // Ctrl+S e aviso ao sair com alterações não salvas.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void save();
      }
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current || savingRef.current) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [save]);

  // Ações de publicação ----------------------------------------------------
  const publish = (when?: string | null) =>
    startBusy(async () => {
      const result = await publishContentAction(kind, id, toPlainJson(dataRef.current), versionRef.current, when);
      if (!result.ok) {
        setError(result.error);
        if (result.code === 'conflict') setSaveState('conflict');
        toast.error(result.error);
        return;
      }
      versionRef.current = result.data.version;
      dirtyRef.current = false;
      setStatus('published');
      setHasPendingDraft(false);
      setSaveState('saved');
      setSavedAt(new Date());
      setError(null);
      const scheduled = when && new Date(when) > new Date();
      setPublishedAt(when ? new Date(when).toISOString() : publishedAt ?? new Date().toISOString());
      applySlug(result.data.slug);
      setModal(null);
      toast.success(scheduled ? 'Publicação agendada.' : result.data.action === 'update' ? 'Publicação atualizada.' : 'Publicado no site.');
      router.refresh();
    });

  const changeStatus = (next: 'draft' | 'archived', message: string) =>
    startBusy(async () => {
      if (dirtyRef.current) await save();
      const result = await setStatusAction(kind, id, next, versionRef.current);
      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }
      versionRef.current = result.data.version;
      setStatus(next);
      setHasPendingDraft(false);
      toast.success(message);
      // Alterações pendentes podem ter voltado a ser a versão de trabalho.
      window.location.reload();
    });

  const discardDraft = () =>
    startBusy(async () => {
      const result = await discardDraftAction(kind, id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success('Alterações descartadas. Mostrando a versão publicada.');
      window.location.reload();
    });

  const remove = () =>
    startBusy(async () => {
      const result = await deleteContentAction(kind, id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success('Conteúdo excluído.');
      dirtyRef.current = false;
      router.push(isArticle ? '/admin/blog' : '/admin/glossario');
    });

  // Campos derivados ---------------------------------------------------------
  const onTitleChange = (value: string) => update('title', value);
  const onTermChange = (value: string) => {
    update('term', value);
    update('alphabet_letter', letterForTerm(value || data.title));
  };

  const scheduledFor = status === 'published' && publishedAt && new Date(publishedAt) > new Date() ? publishedAt : null;
  const situation = reviewSituation(data.review_pending, data.review_notes);
  const observation = reviewText(data.review_notes);
  const setReview = (next: ReviewSituation, text: string) => {
    const review = composeReview(next, text);
    update('review_pending', review.review_pending);
    update('review_notes', review.review_notes);
  };
  const publicPath = isArticle ? `/blog/${data.slug}` : `/glossario/${data.slug}`;

  return (
    <div>
      <EditorHeader
        kind={kind}
        status={status}
        scheduledFor={scheduledFor}
        saveState={saveState}
        savedAt={savedAt}
        hasPendingDraft={hasPendingDraft}
        onSave={() => void save()}
        onPreview={() => setModal('preview')}
        publicPath={status === 'published' && !scheduledFor ? publicPath : null}
      />

      {saveState === 'conflict' ? (
        <Banner tone="danger">
          {error} <button type="button" className="font-semibold underline" onClick={() => window.location.reload()}>Recarregar agora</button>
        </Banner>
      ) : error ? (
        <Banner tone="danger">{error}</Banner>
      ) : null}
      {status === 'published' && hasPendingDraft ? (
        <Banner tone="warning">
          Há alterações salvas que ainda não estão no site. Clique em <strong>Atualizar publicação</strong> para publicá-las ou{' '}
          <button type="button" className="font-semibold underline" onClick={discardDraft} disabled={busy}>descarte as alterações</button>.
        </Banner>
      ) : null}

      {situation !== 'ok' && observation ? (
        <section
          aria-labelledby="observacao"
          className={`mt-4 rounded-md border px-5 py-4 text-sm text-ink ${situation === 'excluir' ? 'border-danger bg-danger-bg' : 'border-gold bg-warning-bg'}`}
        >
          <h2 id="observacao" className="font-sans text-base font-semibold text-ink">
            {situation === 'excluir' ? 'Este conteúdo pode ser excluído' : 'O que precisa ser revisto'}
          </h2>
          <p className="mt-2 max-w-[75ch] whitespace-pre-line leading-relaxed">{observation}</p>
          <button type="button" className="btn btn-outline btn-sm mt-3 bg-white" onClick={() => setReview('ok', '')}>
            Já resolvi, tirar a marcação
          </button>
          {status === 'published' ? <p className="mt-2 text-xs text-muted">A marcação sai da lista depois de clicar em Atualizar publicação.</p> : null}
        </section>
      ) : null}

      <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Coluna principal -------------------------------------------------- */}
        <div className="min-w-0 space-y-6">
          {!isArticle ? (
            <Field label="Termo" hint="Como o termo aparece na lista do glossário. Ex.: Pró-labore" htmlFor="f-term">
              <input id="f-term" className="field text-lg" value={data.term ?? ''} maxLength={160} onChange={(e) => onTermChange(e.target.value)} />
            </Field>
          ) : null}
          <Field label={isArticle ? 'Título' : 'Título da página'} hint={isArticle ? undefined : 'Normalmente uma pergunta. Ex.: O que é pró-labore?'} htmlFor="f-title" count={[data.title.length, 200]}>
            <input
              id="f-title"
              className="field font-serif text-2xl"
              value={data.title}
              maxLength={200}
              onChange={(e) => onTitleChange(e.target.value)}
              onBlur={() => {
                if (!isArticle && !data.term && data.title) onTermChange(canonicalTermFromTitle(data.title));
              }}
            />
          </Field>
          {isArticle ? (
            <Field label="Subtítulo (opcional)" htmlFor="f-subtitle" count={[data.subtitle?.length ?? 0, 300]}>
              <input id="f-subtitle" className="field" value={data.subtitle ?? ''} maxLength={300} onChange={(e) => update('subtitle', e.target.value)} />
            </Field>
          ) : null}
          {isArticle ? (
            <Field label="Resumo" hint="Aparece na lista do blog, ao compartilhar e no Google. Uma ou duas frases." htmlFor="f-excerpt" count={[data.excerpt?.length ?? 0, 600]}>
              <textarea id="f-excerpt" className="field" rows={3} maxLength={600} value={data.excerpt ?? ''} onChange={(e) => update('excerpt', e.target.value)} />
            </Field>
          ) : (
            <Field label="Definição curta" hint="Resposta direta em até três frases. Aparece em destaque no topo e na lista do glossário." htmlFor="f-short" count={[data.short_definition?.length ?? 0, 600]}>
              <textarea id="f-short" className="field" rows={3} maxLength={600} value={data.short_definition ?? ''} onChange={(e) => update('short_definition', e.target.value)} />
            </Field>
          )}
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink" id="lbl-content">Conteúdo</p>
            <RichTextEditor value={data.content_json} onChange={(doc) => update('content_json', doc)} label="Conteúdo" />
          </div>
          <ReferencesEditor value={data.references} onChange={(refs) => update('references', refs)} />
        </div>

        {/* Lateral ------------------------------------------------------------ */}
        <aside className="space-y-5">
          <Panel title="Publicação">
            <PublicationActions
              status={status}
              scheduledFor={scheduledFor}
              busy={busy}
              isAdmin={isAdmin}
              onSave={() => void save()}
              onPublish={() => publish(null)}
              onSchedule={() => setModal('schedule')}
              onUnpublish={() => changeStatus('draft', scheduledFor ? 'Agendamento cancelado.' : 'Conteúdo despublicado. Ele voltou a ser rascunho.')}
              onArchive={() => changeStatus('archived', 'Conteúdo arquivado.')}
              onRestoreDraft={() => changeStatus('draft', 'Conteúdo voltou para rascunho.')}
              onDelete={() => setModal('delete')}
              onHistory={() => setModal('history')}
            />
          </Panel>

          {isArticle ? (
            <>
              <Panel title="Categoria">
                <label className="sr-only" htmlFor="f-category">Categoria</label>
                <select id="f-category" className="field" value={data.category_id ?? ''} onChange={(e) => update('category_id', e.target.value)}>
                  <option value="">Sem categoria</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </Panel>
              <Panel title="Imagem de capa">
                {cover ? null : <p className="mb-3 text-sm text-muted">Se você não escolher uma capa, o site mostra uma foto ligada ao assunto do artigo.</p>}
                <CoverInput
                  cover={cover}
                  alt={data.cover_alt ?? ''}
                  onAltChange={(v) => update('cover_alt', v)}
                  onChange={(m) => {
                    setCover(m);
                    update('cover_image_id', m?.id ?? '');
                    update('cover_alt', m?.alt_text ?? '');
                  }}
                />
              </Panel>
            </>
          ) : null}

          <MoreOptions summary={isArticle ? 'Autor, revisão técnica, Google e destaque' : 'Sinônimos, termos relacionados, letra, revisão técnica, Google e destaque'}>
            {isArticle ? (
              <Panel flat title="Autoria">
                <Field label="Nome do autor (opcional)" hint="Se ficar vazio, o artigo aparece como da Máxima Assessoria Contábil." htmlFor="f-author">
                  <input id="f-author" className="field" maxLength={120} value={data.author_name ?? ''} onChange={(e) => update('author_name', e.target.value)} />
                </Field>
              </Panel>
            ) : (
              <>
                <Panel flat title="Sinônimos e palavras-chave">
                  <ListInput label="Sinônimos" hint="Separe por vírgula." value={data.synonyms ?? []} onChange={(v) => update('synonyms', v)} max={20} />
                  <ListInput label="Palavras-chave para a busca" hint="Separe por vírgula." value={data.keywords ?? []} onChange={(v) => update('keywords', v)} max={30} className="mt-4" />
                </Panel>
                <Panel flat title="Termos relacionados">
                  <RelatedTermsInput
                    excludeId={id}
                    value={relatedTerms}
                    onChange={(terms) => {
                      setRelatedTerms(terms);
                      update('related_term_ids', terms.map((t) => t.id));
                    }}
                  />
                </Panel>
                <Panel flat title="Letra do glossário">
                  <label className="sr-only" htmlFor="f-letter">Letra</label>
                  <select id="f-letter" className="field" value={data.alphabet_letter ?? 'A'} onChange={(e) => update('alphabet_letter', e.target.value)}>
                    {GLOSSARY_LETTERS.map((l) => (
                      <option key={l} value={l}>{l === '#' ? '# (números e símbolos)' : l}</option>
                    ))}
                  </select>
                  <p className="mt-2 text-xs text-muted">Definida automaticamente pela primeira letra do termo.</p>
                </Panel>
              </>
            )}
            <Panel flat title="Revisão técnica">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Revisado em" htmlFor="f-reviewed">
                  <input id="f-reviewed" type="date" className="field text-sm" value={data.last_reviewed_at} onChange={(e) => update('last_reviewed_at', e.target.value)} />
                </Field>
                <Field label="Próxima revisão" htmlFor="f-next">
                  <input id="f-next" type="date" className="field text-sm" value={data.next_review_at} onChange={(e) => update('next_review_at', e.target.value)} />
                </Field>
              </div>
              <Field label="Revisado por" htmlFor="f-reviewer" className="mt-3">
                <input id="f-reviewer" className="field text-sm" maxLength={120} value={data.reviewed_by} onChange={(e) => update('reviewed_by', e.target.value)} />
              </Field>
              <Field label="Marcação" htmlFor="f-situation" className="mt-3">
                <select id="f-situation" className="field text-sm" value={situation} onChange={(e) => setReview(e.target.value as ReviewSituation, observation)}>
                  <option value="ok">Nenhuma</option>
                  <option value="revisar">Precisa de revisão</option>
                  <option value="excluir">Pode excluir</option>
                </select>
              </Field>
              <Field label="Observação" hint="Só a equipe vê. Não aparece no site." htmlFor="f-notes" className="mt-3">
                <textarea id="f-notes" className="field text-sm" rows={5} maxLength={1980} value={observation} onChange={(e) => setReview(situation, e.target.value)} />
              </Field>
            </Panel>

            <Panel flat title="Google e compartilhamento">
              <Field label="Título para o Google (opcional)" htmlFor="f-seo-title" count={[data.seo_title.length, 70]}>
                <input id="f-seo-title" className="field text-sm" maxLength={70} value={data.seo_title} onChange={(e) => update('seo_title', e.target.value)} placeholder={data.title} />
              </Field>
              <Field label="Descrição para o Google (opcional)" htmlFor="f-seo-desc" count={[data.seo_description.length, 170]} className="mt-3">
                <textarea
                  id="f-seo-desc"
                  className="field text-sm"
                  rows={3}
                  maxLength={170}
                  value={data.seo_description}
                  onChange={(e) => update('seo_description', e.target.value)}
                  placeholder={(isArticle ? data.excerpt : data.short_definition)?.slice(0, 160)}
                />
              </Field>
              <div className="mt-4 rounded border border-line bg-white p-3 text-sm" aria-label="Prévia no Google">
                <p className="truncate text-xs text-muted">maximacontabilidadems.com.br{publicPath}</p>
                <p className="mt-0.5 line-clamp-1 text-[#1a0dab]">{data.seo_title || data.title || 'Título'}</p>
                <p className="line-clamp-2 text-xs text-muted">{data.seo_description || (isArticle ? data.excerpt : data.short_definition) || 'Descrição'}</p>
              </div>
            </Panel>

            <Panel flat title="Destaque">
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1 size-4 accent-[var(--ink)]" checked={data.featured} onChange={(e) => update('featured', e.target.checked)} />
                {isArticle ? 'Destacar este artigo' : 'Destacar este termo no glossário'}
              </label>
            </Panel>
          </MoreOptions>
        </aside>
      </div>

      {/* Diálogos ------------------------------------------------------------ */}
      <PreviewModal open={modal === 'preview'} onClose={() => setModal(null)} data={data} kind={kind} cover={cover} />
      <HistoryModal open={modal === 'history'} onClose={() => setModal(null)} kind={kind} id={id} />
      <ScheduleModal open={modal === 'schedule'} onClose={() => setModal(null)} busy={busy} onConfirm={(when) => publish(when)} />
      <Modal
        open={modal === 'delete'}
        onClose={() => setModal(null)}
        title="Excluir conteúdo"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setModal(null)}>Cancelar</button>
            <button type="button" className="btn btn-danger btn-sm" onClick={remove} disabled={busy}>
              <Trash2 aria-hidden size={16} /> Excluir
            </button>
          </>
        }
      >
        <p>
          O conteúdo sai do site e da lista do painel. O histórico de versões é mantido no banco e um administrador técnico
          pode recuperá-lo se necessário.
        </p>
      </Modal>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Partes da interface
// ---------------------------------------------------------------------------
function EditorHeader({
  kind,
  status,
  scheduledFor,
  saveState,
  savedAt,
  hasPendingDraft,
  onSave,
  onPreview,
  publicPath,
}: {
  kind: ContentKind;
  status: ContentStatus;
  scheduledFor: string | null;
  saveState: SaveState;
  savedAt: Date | null;
  hasPendingDraft: boolean;
  onSave: () => void;
  onPreview: () => void;
  publicPath: string | null;
}) {
  const label =
    saveState === 'saving'
      ? 'Salvando…'
      : saveState === 'dirty'
        ? 'Alterações não salvas'
        : saveState === 'error'
          ? 'Não foi possível salvar'
          : saveState === 'conflict'
            ? 'Conflito de edição'
            : savedAt
              ? `Salvo às ${savedAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}${status === 'published' && hasPendingDraft ? ' (rascunho)' : ''}`
              : 'Tudo salvo';
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link href={kind === 'article' ? '/admin/blog' : '/admin/glossario'} className="text-sm text-muted hover:text-ink hover:underline">
          {kind === 'article' ? 'Blog' : 'Glossário'}
        </Link>
        <span aria-hidden className="text-line-strong">/</span>
        <StatusBadge status={status} scheduled={!!scheduledFor} />
        <span role="status" aria-live="polite" className={`text-sm ${saveState === 'error' || saveState === 'conflict' ? 'text-danger' : 'text-muted'}`}>
          {label}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {publicPath ? (
          <a href={publicPath} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            <ExternalLink aria-hidden size={16} /> Ver no site
          </a>
        ) : null}
        <button type="button" className="btn btn-outline btn-sm" onClick={onPreview}>
          <Eye aria-hidden size={16} /> Pré-visualizar
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={onSave} disabled={saveState === 'saving' || saveState === 'conflict'}>
          <Save aria-hidden size={16} /> Salvar
        </button>
      </div>
    </div>
  );
}

function PublicationActions(props: {
  status: ContentStatus;
  scheduledFor: string | null;
  busy: boolean;
  isAdmin: boolean;
  onSave: () => void;
  onPublish: () => void;
  onSchedule: () => void;
  onUnpublish: () => void;
  onArchive: () => void;
  onRestoreDraft: () => void;
  onDelete: () => void;
  onHistory: () => void;
}) {
  const { status, scheduledFor, busy } = props;
  return (
    <div className="space-y-2">
      {scheduledFor ? (
        <p className="rounded bg-warning-bg px-3 py-2 text-sm text-ink">
          Agendado para {new Date(scheduledFor).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' })}.
        </p>
      ) : null}
      {status === 'draft' ? (
        <>
          <button type="button" className="btn btn-primary w-full" onClick={props.onPublish} disabled={busy}>
            <Send aria-hidden size={16} /> Publicar agora
          </button>
          <button type="button" className="btn btn-outline w-full" onClick={props.onSchedule} disabled={busy}>
            <CalendarClock aria-hidden size={16} /> Agendar publicação
          </button>
        </>
      ) : null}
      {status === 'published' ? (
        <>
          <button type="button" className="btn btn-primary w-full" onClick={props.onPublish} disabled={busy}>
            <Send aria-hidden size={16} /> {scheduledFor ? 'Publicar agora' : 'Atualizar publicação'}
          </button>
          <button type="button" className="btn btn-outline w-full" onClick={props.onUnpublish} disabled={busy}>
            <Undo2 aria-hidden size={16} /> {scheduledFor ? 'Cancelar agendamento' : 'Despublicar'}
          </button>
        </>
      ) : null}
      {status === 'archived' ? (
        <button type="button" className="btn btn-outline w-full" onClick={props.onRestoreDraft} disabled={busy}>
          <RotateCcw aria-hidden size={16} /> Voltar para rascunho
        </button>
      ) : null}
      <div className="flex flex-wrap gap-2 pt-2">
        <button type="button" className="btn btn-outline btn-sm flex-1" onClick={props.onHistory}>
          <History aria-hidden size={15} /> Versões
        </button>
        {status !== 'archived' ? (
          <button type="button" className="btn btn-outline btn-sm flex-1" onClick={props.onArchive} disabled={busy}>
            <Archive aria-hidden size={15} /> Arquivar
          </button>
        ) : null}
      </div>
      {props.isAdmin ? (
        <button type="button" className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-sm text-danger hover:underline" onClick={props.onDelete} disabled={busy}>
          <Trash2 aria-hidden size={15} /> Excluir
        </button>
      ) : null}
    </div>
  );
}

function Panel({ title, children, flat }: { title: string; children: ReactNode; flat?: boolean }) {
  return (
    <section className={flat ? 'border-t border-line p-4 first:border-t-0' : 'rounded-md border border-line bg-white p-4'} aria-label={title}>
      <h2 className="mb-3 font-sans text-sm font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

/** Campos que a maioria dos conteúdos não precisa mexer: ficam recolhidos. */
function MoreOptions({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="group rounded-md border border-line bg-white">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md px-4 py-3 hover:bg-paper [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-sans text-sm font-semibold text-ink">Mais opções</span>
          <span className="block text-xs text-muted">{summary}</span>
        </span>
        <ChevronDown aria-hidden size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-line">{children}</div>
    </details>
  );
}

function Field({ label, hint, htmlFor, count, children, className }: { label: string; hint?: string; htmlFor: string; count?: [number, number]; children: ReactNode; className?: string }) {
  const over = count && count[0] > count[1] * 0.92;
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="block text-sm font-medium text-ink">{label}</label>
        {count ? <span className={`text-xs ${over ? 'text-gold-text' : 'text-muted'}`}>{count[0]}/{count[1]}</span> : null}
      </div>
      <div className="mt-1.5">{children}</div>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

function Banner({ tone, children }: { tone: 'danger' | 'warning'; children: ReactNode }) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={`mt-4 rounded-md px-4 py-3 text-sm ${tone === 'danger' ? 'bg-danger-bg text-danger' : 'bg-warning-bg text-ink'}`}>
      {children}
    </div>
  );
}

function ListInput({ label, hint, value, onChange, max, className }: { label: string; hint?: string; value: string[]; onChange: (v: string[]) => void; max: number; className?: string }) {
  const [text, setText] = useState(value.join(', '));
  const inputId = useId();
  return (
    <div className={className}>
      <label htmlFor={inputId} className="block text-sm font-medium text-ink">{label}</label>
      <input
        id={inputId}
        className="field mt-1.5 text-sm"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          const items = [...new Set(text.split(',').map((s) => s.trim()).filter(Boolean))].slice(0, max);
          setText(items.join(', '));
          onChange(items);
        }}
      />
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

function RelatedTermsInput({ excludeId, value, onChange }: { excludeId: string; value: { id: string; term: string }[]; onChange: (v: { id: string; term: string }[]) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ id: string; term: string }[]>([]);
  const searching = query.trim().length >= 2;
  const visible = searching ? results : [];
  useEffect(() => {
    if (!searching) return;
    const t = setTimeout(async () => {
      const r = await searchTermsAction(query, excludeId);
      if (r.ok) setResults(r.data.filter((x) => !value.some((v) => v.id === x.id)));
    }, 250);
    return () => clearTimeout(t);
  }, [query, searching, excludeId, value]);
  return (
    <div>
      {value.length ? (
        <ul className="mb-3 flex flex-wrap gap-2">
          {value.map((t) => (
            <li key={t.id} className="inline-flex items-center gap-1 rounded-full bg-lilac py-1 pl-3 pr-1 text-sm">
              {t.term}
              <button type="button" className="inline-flex size-6 items-center justify-center rounded-full hover:bg-lilac-deep" onClick={() => onChange(value.filter((v) => v.id !== t.id))}>
                <X aria-hidden size={14} />
                <span className="sr-only">Remover {t.term}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-3 text-xs text-muted">Sem escolha manual, o site mostra outros termos da mesma letra.</p>
      )}
      <label htmlFor="related-search" className="sr-only">Buscar termo relacionado</label>
      <input id="related-search" className="field text-sm" placeholder="Buscar termo…" value={query} onChange={(e) => setQuery(e.target.value)} disabled={value.length >= 12} />
      {visible.length ? (
        <ul className="mt-1 max-h-56 overflow-y-auto rounded border border-line bg-white shadow-sm">
          {visible.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-lilac"
                onClick={() => {
                  onChange([...value, r]);
                  setQuery('');
                  setResults([]);
                }}
              >
                <Plus aria-hidden size={14} /> {r.term}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function ReferencesEditor({ value, onChange }: { value: ReferenceInput[]; onChange: (v: ReferenceInput[]) => void }) {
  const set = (i: number, key: keyof ReferenceInput, v: string) => onChange(value.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
  return (
    <section className="rounded-md border border-line bg-white p-4" aria-labelledby="fontes-titulo">
      <div className="flex items-center justify-between gap-3">
        <h2 id="fontes-titulo" className="font-sans text-sm font-semibold text-ink">Fontes oficiais consultadas</h2>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onChange([...value, { title: '', url: '', institution: '', accessed_at: new Date().toISOString().slice(0, 10), published_at: '' }])}
          disabled={value.length >= 30}
        >
          <Plus aria-hidden size={15} /> Adicionar fonte
        </button>
      </div>
      <p className="mt-1 text-xs text-muted">Leis, instruções normativas e páginas oficiais usadas no texto. Aparecem no fim da página.</p>
      {value.length ? (
        <ol className="mt-4 space-y-4">
          {value.map((r, i) => (
            <li key={i} className="grid gap-2 border-t border-line pt-4 sm:grid-cols-2">
              <input aria-label={`Título da fonte ${i + 1}`} className="field text-sm sm:col-span-2" placeholder="Título (ex.: Instrução Normativa RFB nº 2.240/2024)" value={r.title} maxLength={300} onChange={(e) => set(i, 'title', e.target.value)} />
              <input aria-label={`Link da fonte ${i + 1}`} className="field text-sm" placeholder="https://www.gov.br/…" value={r.url ?? ''} maxLength={2048} onChange={(e) => set(i, 'url', e.target.value)} />
              <input aria-label={`Instituição da fonte ${i + 1}`} className="field text-sm" placeholder="Instituição (ex.: Receita Federal)" value={r.institution ?? ''} maxLength={200} onChange={(e) => set(i, 'institution', e.target.value)} />
              <label className="text-xs text-muted">
                Consultado em
                <input type="date" className="field mt-1 text-sm" value={r.accessed_at ?? ''} onChange={(e) => set(i, 'accessed_at', e.target.value)} />
              </label>
              <div className="flex items-end justify-end">
                <button type="button" className="btn btn-outline btn-sm text-danger" onClick={() => onChange(value.filter((_, j) => j !== i))}>
                  <Trash2 aria-hidden size={15} /> Remover
                </button>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

function PreviewModal({ open, onClose, data, kind, cover }: { open: boolean; onClose: () => void; data: EditorData; kind: ContentKind; cover: PickedMedia | null }) {
  const [width, setWidth] = useState<'desktop' | 'mobile'>('desktop');
  const doc = useMemo(() => (open ? sanitizeDoc(data.content_json) : null), [open, data.content_json]);
  return (
    <Modal open={open} onClose={onClose} title="Pré-visualização" size="full">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">Assim o conteúdo vai aparecer no site. Nada é publicado ao pré-visualizar.</p>
        <div className="flex gap-1" role="group" aria-label="Largura da tela">
          <button type="button" aria-pressed={width === 'desktop'} onClick={() => setWidth('desktop')} className="btn btn-outline btn-sm aria-pressed:bg-ink aria-pressed:text-white">
            <Monitor aria-hidden size={16} /> Computador
          </button>
          <button type="button" aria-pressed={width === 'mobile'} onClick={() => setWidth('mobile')} className="btn btn-outline btn-sm aria-pressed:bg-ink aria-pressed:text-white">
            <Smartphone aria-hidden size={16} /> Celular
          </button>
        </div>
      </div>
      <div className={`mx-auto rounded border border-line bg-paper px-5 py-10 transition-[max-width] duration-200 sm:px-10 ${width === 'mobile' ? 'max-w-[390px]' : 'max-w-5xl'}`}>
        {kind === 'glossary_term' ? <p className="font-serif text-6xl leading-none text-gold">{data.alphabet_letter}</p> : null}
        <h1 className={`mt-4 leading-tight ${width === 'mobile' ? 'text-3xl' : 'text-5xl'}`}>{data.title || 'Sem título'}</h1>
        {kind === 'article' && (data.subtitle || data.excerpt) ? <p className="mt-4 font-serif text-xl text-muted">{data.subtitle || data.excerpt}</p> : null}
        {kind === 'article' && cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover.public_url} alt={data.cover_alt ?? ''} className="mt-8 max-h-96 w-full object-cover" />
        ) : null}
        {kind === 'glossary_term' && data.short_definition ? (
          <div className="mt-8 max-w-[68ch] bg-lilac px-6 py-5">
            <p className="text-sm font-semibold text-ink">Em resumo</p>
            <p className="mt-2 font-serif text-xl leading-relaxed">{data.short_definition}</p>
          </div>
        ) : null}
        {doc ? <RichText doc={doc} className="mt-10" /> : null}
      </div>
    </Modal>
  );
}

const ACTION_LABEL: Record<string, string> = {
  create: 'Criado',
  publish: 'Publicado',
  update: 'Publicação atualizada',
  unpublish: 'Despublicado',
  archive: 'Arquivado',
  restore: 'Versão restaurada',
  import: 'Importado do site anterior',
};

function HistoryModal({ open, onClose, kind, id }: { open: boolean; onClose: () => void; kind: ContentKind; id: string }) {
  const [items, setItems] = useState<RevisionItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void listRevisionsAction(kind, id).then((r) => {
      if (cancelled) return;
      if (r.ok) setItems(r.data);
      else setError(r.error);
    });
    return () => {
      cancelled = true;
    };
  }, [open, kind, id]);
  const restore = (rev: RevisionItem) =>
    start(async () => {
      const r = await restoreRevisionAction(rev.id);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success(`Versão ${rev.version} restaurada. Revise e publique quando quiser.`);
      window.location.reload();
    });
  return (
    <Modal open={open} onClose={onClose} title="Histórico de versões">
      <p className="text-sm text-muted">
        Cada publicação, despublicação e restauração gera uma versão. Restaurar não apaga nada: a versão escolhida vira a
        versão de trabalho, e você decide quando publicar. O endereço da página continua o mesmo.
      </p>
      {error ? <p role="alert" className="mt-4 text-danger">{error}</p> : null}
      {!items && !error ? <p className="mt-6 text-muted">Carregando…</p> : null}
      {items?.length === 0 ? <p className="mt-6 text-muted">Ainda não há versões registradas.</p> : null}
      {items?.length ? (
        <ol className="mt-5 divide-y divide-line border-y border-line">
          {items.map((rev, i) => (
            <li key={rev.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-ink">
                  Versão {rev.version} · {ACTION_LABEL[rev.action] ?? rev.action}
                </p>
                <p className="text-sm text-muted">
                  {new Date(rev.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                  {rev.author ? `, por ${rev.author}` : ''}
                  {rev.note ? `. ${rev.note}` : ''}
                </p>
              </div>
              {i > 0 ? (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => restore(rev)} disabled={busy}>
                  <RotateCcw aria-hidden size={15} /> Restaurar
                </button>
              ) : (
                <span className="text-xs text-muted">Versão mais recente</span>
              )}
            </li>
          ))}
        </ol>
      ) : null}
    </Modal>
  );
}

function ScheduleModal({ open, onClose, onConfirm, busy }: { open: boolean; onClose: () => void; onConfirm: (iso: string) => void; busy: boolean }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const confirm = () => {
    const date = new Date(value);
    if (!value || Number.isNaN(date.getTime())) return setError('Escolha a data e o horário.');
    if (date.getTime() < Date.now() + 60_000) return setError('Escolha um horário no futuro.');
    setError(null);
    onConfirm(date.toISOString());
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Agendar publicação"
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-ink btn-sm" onClick={confirm} disabled={busy}>Agendar</button>
        </>
      }
    >
      <label htmlFor="schedule-at" className="block text-sm font-medium">Data e horário (horário de Brasília/Campo Grande do seu computador)</label>
      <input id="schedule-at" type="datetime-local" className="field mt-1.5" value={value} onChange={(e) => setValue(e.target.value)} />
      <p className="mt-2 text-xs text-muted">O conteúdo aparece no site até uma hora depois do horário agendado.</p>
      {error ? <p role="alert" className="mt-3 rounded bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p> : null}
    </Modal>
  );
}
