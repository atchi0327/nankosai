import { supabase } from '../lib/supabase';
import { FaqItem } from '../types';

interface FaqRow {
  id: string;
  category: string;
  question: string;
  answer: string;
  sort_order: number;
  is_published: boolean;
  updated_at: string;
}

const mapRowToFaq = (row: FaqRow): FaqItem => ({
  id: row.id,
  category: row.category || 'その他',
  question: row.question,
  answer: row.answer,
  sortOrder: row.sort_order ?? 0,
  isPublished: row.is_published ?? true,
  updatedAt: row.updated_at
});

export const fetchFaqItems = async (): Promise<FaqItem[]> => {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('faq_items')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return ((data || []) as FaqRow[]).map(mapRowToFaq);
};

export const upsertFaqItem = async (item: FaqItem): Promise<FaqItem> => {
  if (!supabase) throw new Error('Supabase が設定されていません');

  const payload = {
    id: item.id,
    category: item.category.trim() || 'その他',
    question: item.question.trim(),
    answer: item.answer.trim(),
    sort_order: item.sortOrder,
    is_published: item.isPublished,
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from('faq_items')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error) throw error;
  return mapRowToFaq(data as FaqRow);
};

export const deleteFaqItem = async (id: string): Promise<void> => {
  if (!supabase) throw new Error('Supabase が設定されていません');
  const { error } = await supabase.from('faq_items').delete().eq('id', id);
  if (error) throw error;
};

export const reorderFaqItems = async (items: FaqItem[]): Promise<void> => {
  if (!supabase) throw new Error('Supabase が設定されていません');
  const now = new Date().toISOString();

  await Promise.all(
    items.map(async (item, index) => {
      const { error } = await supabase
        .from('faq_items')
        .update({ sort_order: index, updated_at: now })
        .eq('id', item.id);
      if (error) throw error;
    })
  );
};

export const subscribeFaqItems = (onChange: () => void): (() => void) => {
  if (!supabase) return () => {};

  const client = supabase;
  const channel = client
    .channel(`faq_items_sync_${Date.now()}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'faq_items' },
      () => {
        onChange();
      }
    )
    .subscribe();

  return () => {
    client.removeChannel(channel);
  };
};
