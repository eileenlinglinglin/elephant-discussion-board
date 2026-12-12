-- 001_discussion_board.sql
-- 互動討論平台（結合大象保護與人道教育教材）Supabase Postgres Schema & RLS

-- 1. 使用者身分資料表（區分學生與教師）
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'student' check (role in ('student', 'teacher')),
  created_at timestamptz not null default now()
);

-- 新註冊使用者自動建立 profile（預設 student，可透過 user_metadata 指定 display_name）
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. 討論貼文資料表
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  track_tag text not null check (track_tag in ('k3_empathy', 'hs_debate', 'material_qa')),
  title text not null check (char_length(trim(title)) > 0),
  content text not null check (char_length(trim(content)) > 0),
  source_ref text,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_posts_pinned_created on public.posts (is_pinned desc, created_at desc);

-- 3. 討論回覆資料表
create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_replies_post_created on public.replies (post_id, created_at asc);

-- 4. 貼文按讚／同理心支持資料表
create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 5. 輔助函式：檢查目前登入者是否為教師
create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'teacher'
  );
$$;

-- 6. 啟用 Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.replies enable row level security;
alter table public.post_likes enable row level security;

-- Profiles 政策
create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can update own display_name"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Posts 政策
create policy "Posts are viewable by everyone"
  on public.posts for select
  using (true);

create policy "Authenticated users can create posts"
  on public.posts for insert
  with check (auth.uid() = author_id);

create policy "Authors or teachers can update posts"
  on public.posts for update
  using (auth.uid() = author_id or public.is_teacher())
  with check (auth.uid() = author_id or public.is_teacher());

create policy "Authors or teachers can delete posts"
  on public.posts for delete
  using (auth.uid() = author_id or public.is_teacher());

-- Replies 政策
create policy "Replies are viewable by everyone"
  on public.replies for select
  using (true);

create policy "Authenticated users can create replies"
  on public.replies for insert
  with check (auth.uid() = author_id);

create policy "Authors or teachers can delete replies"
  on public.replies for delete
  using (auth.uid() = author_id or public.is_teacher());

-- Post Likes 政策
create policy "Post likes are viewable by everyone"
  on public.post_likes for select
  using (true);

create policy "Authenticated users can like posts"
  on public.post_likes for insert
  with check (auth.uid() = user_id);

create policy "Users can remove own likes"
  on public.post_likes for delete
  using (auth.uid() = user_id);

-- 7. 啟用 Supabase Realtime
alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.replies;
alter publication supabase_realtime add table public.post_likes;
