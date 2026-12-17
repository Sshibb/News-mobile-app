import { supabase } from '../lib/supabase';

export async function syncSourcesToCloud(userId: string, sources: { id: string; enabled: boolean }[]): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('user_sources')
      .upsert(
        sources.map((s) => ({ user_id: userId, source_id: s.id, enabled: s.enabled })),
        { onConflict: 'user_id,source_id' }
      );
    return !error;
  } catch {
    return false;
  }
}

export async function loadSourcesFromCloud(userId: string): Promise<Record<string, boolean> | null> {
  try {
    const { data, error } = await supabase
      .from('user_sources')
      .select('source_id, enabled')
      .eq('user_id', userId);
    if (error || !data) return null;
    const map: Record<string, boolean> = {};
    for (const row of data) map[row.source_id] = row.enabled;
    return map;
  } catch {
    return null;
  }
}

export async function trackArticleRead(userId: string, articleId: string, title: string, source: string, category: string): Promise<void> {
  try {
    await supabase.from('reading_history').upsert(
      { user_id: userId, article_id: articleId, title, source, category, read_at: new Date().toISOString() },
      { onConflict: 'user_id,article_id' }
    );
  } catch {}
}

export async function loadReadingHistory(userId: string, limit = 50): Promise<{ article_id: string; title: string; source: string; read_at: string }[]> {
  try {
    const { data, error } = await supabase
      .from('reading_history')
      .select('article_id, title, source, read_at')
      .eq('user_id', userId)
      .order('read_at', { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export const SQL_SCHEMA = `
create table if not exists user_sources (
  user_id uuid references auth.users(id) on delete cascade not null,
  source_id text not null,
  enabled boolean default true not null,
  primary key (user_id, source_id)
);

create table if not exists reading_history (
  user_id uuid references auth.users(id) on delete cascade not null,
  article_id text not null,
  title text not null,
  source text not null,
  category text not null,
  read_at timestamptz default now() not null,
  primary key (user_id, article_id)
);

alter table user_sources enable row level security;
alter table reading_history enable row level security;

create policy "Users can manage own sources" on user_sources
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage own history" on reading_history
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
`;
