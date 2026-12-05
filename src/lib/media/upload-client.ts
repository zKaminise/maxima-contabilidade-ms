'use client';

import { slugify } from '@/lib/content/text';
import { browserDb } from '@/lib/supabase/browser';
import type { MediaAssetRow } from '@/types/database';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const MAX_INPUT_BYTES = 20 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 5 * 1024 * 1024;
const MAX_WIDTH = 1920;

export type UploadInput = { file: File; altText: string; caption?: string; source?: string; license?: string };

/** Redimensiona e converte para WebP no navegador (menos peso, sem depender do servidor). */
async function toWebp(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_WIDTH / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Seu navegador não conseguiu processar a imagem.');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  for (const quality of [0.82, 0.72, 0.6]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    if (blob && blob.size <= MAX_OUTPUT_BYTES) return { blob, width, height };
  }
  throw new Error('A imagem continua grande demais mesmo depois de otimizada. Use uma imagem menor.');
}

export async function uploadImage({ file, altText, caption, source, license }: UploadInput): Promise<MediaAssetRow> {
  if (!ACCEPTED.includes(file.type)) throw new Error('Formato não aceito. Envie JPG, PNG, WebP, AVIF ou GIF.');
  if (file.size > MAX_INPUT_BYTES) throw new Error('Arquivo muito grande. O limite é 20 MB antes da otimização.');
  if (!altText.trim()) throw new Error('Descreva a imagem no texto alternativo. Ele é lido por leitores de tela e pelo Google.');

  const db = browserDb();
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) throw new Error('Sua sessão expirou. Entre novamente.');

  const { blob, width, height } = file.type === 'image/gif' ? { blob: file as Blob, width: 0, height: 0 } : await toWebp(file);
  if (blob.size > MAX_OUTPUT_BYTES) throw new Error('A imagem passa de 5 MB. Use uma imagem menor.');
  const isGif = file.type === 'image/gif';
  const base = slugify(file.name.replace(/\.[^.]+$/, ''), 60) || 'imagem';
  const now = new Date();
  const path = `uploads/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${crypto.randomUUID().slice(0, 8)}-${base}.${isGif ? 'gif' : 'webp'}`;

  const upload = await db.storage.from('media').upload(path, blob, {
    contentType: isGif ? 'image/gif' : 'image/webp',
    cacheControl: '31536000',
    upsert: false,
  });
  if (upload.error) throw new Error('Não foi possível enviar a imagem. Verifique sua conexão e tente de novo.');

  const publicUrl = db.storage.from('media').getPublicUrl(path).data.publicUrl;
  const { data, error } = await db
    .from('media_assets')
    .insert({
      bucket: 'media',
      storage_path: path,
      public_url: publicUrl,
      file_name: path.split('/').pop()!,
      mime_type: isGif ? 'image/gif' : 'image/webp',
      file_size: blob.size,
      width: width || null,
      height: height || null,
      alt_text: altText.trim().slice(0, 300),
      caption: caption?.trim() || null,
      source: source?.trim() || null,
      license: license?.trim() || null,
      uploaded_by: auth.user.id,
    })
    .select('*')
    .single();
  if (error || !data) {
    await db.storage.from('media').remove([path]);
    throw new Error('A imagem foi enviada, mas não foi registrada na biblioteca. Tente de novo.');
  }
  return data;
}
