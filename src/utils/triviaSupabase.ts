import { supabase } from '../lib/supabase'; // ← 既存のSupabaseクライアントのパスに合わせて変更
import { TriviaCard } from '../types';

const TABLE_NAME = 'nanko_trivia_cards';

type TriviaCardRow = {
  id: string;
  title: string;
  content: string;
  is_satsunan_only: boolean;
  sort_order: number;
  updated_at?: string;
};

const toTriviaCard = (row: TriviaCardRow): TriviaCard => ({
  id: row.id,
  title: row.title,
  content: row.content,
  isSatsunanOnly: Boolean(row.is_satsunan_only),
  sortOrder: row.sort_order ?? 0,
  updatedAt: row.updated_at
});

const toRow = (card: TriviaCard): TriviaCardRow => ({
  id: card.id,
  title: card.title,
  content: card.content,
  is_satsunan_only: card.isSatsunanOnly,
  sort_order: card.sortOrder,
  updated_at: new Date().toISOString()
});

export async function fetchTriviaCards(): Promise<TriviaCard[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return (data as TriviaCardRow[]).map(toTriviaCard);
}

export async function upsertTriviaCard(card: TriviaCard): Promise<TriviaCard> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .upsert(toRow(card), { onConflict: 'id' })
    .select()
    .single();

  if (error) throw error;
  return toTriviaCard(data as TriviaCardRow);
}

export async function deleteTriviaCard(id: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function reorderTriviaCards(cards: TriviaCard[]): Promise<void> {
  const rows = cards.map((card, index) =>
    toRow({ ...card, sortOrder: index })
  );
  const { error } = await supabase
    .from(TABLE_NAME)
    .upsert(rows, { onConflict: 'id' });

  if (error) throw error;
}

export function subscribeTriviaCards(onChange: () => void): () => void {
  const channel = supabase
    .channel('nanko_trivia_cards_changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: TABLE_NAME },
      () => {
        onChange();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
