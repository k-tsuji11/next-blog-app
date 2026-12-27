
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type PostSummary = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  categories: {
    category: {
      id: string;
      name: string;
    };
  }[];
};

export default function HomePage() {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [error, setError] = useState("");

  // 追加機能
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [message, setMessage] = useState("");

  // 記事の取得
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch("/api/posts", {
          cache: "no-store",
        });

        if (!res.ok) throw new Error("取得失敗");

        const data: PostSummary[] = await res.json();
        setPosts(data);
      } catch (error) {
        console.error(error);
        setError("記事を取得できませんでした。");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();

    // 保存されたお気に入りを取得
    try {
      const saved = localStorage.getItem("blogFavorites");

      if (saved) {
        const data = JSON.parse(saved);

        if (Array.isArray(data)) {
          setFavorites(
            data.filter((id) => typeof id === "string"),
          );
        }
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  // 通知を3秒後に消す
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [message]);

  // お気に入り登録・解除
  const toggleFavorite = (id: string) => {
    const exists = favorites.includes(id);

    const updated = exists
      ? favorites.filter((favoriteId) => favoriteId !== id)
      : [...favorites, id];

    try {
      localStorage.setItem(
        "blogFavorites",
        JSON.stringify(updated),
      );

      setFavorites(updated);

      setMessage(
        exists
          ? "お気に入りを解除しました"
          : "お気に入りに追加しました",
      );
    } catch (error) {
      console.error(error);
      setMessage("お気に入りを保存できませんでした");
    }
  };

  // 記事URLのコピー
  const copyLink = async (id: string) => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/posts/${id}`,
      );

      setMessage("記事のURLをコピーしました");
    } catch {
      setMessage("URLのコピーに失敗しました");
    }
  };

  // HTMLタグを除去
  const plainText = (content: string) =>
    content.replace(/<[^>]*>/g, "");

  // 読了時間の計算
  const readingTime = (content: string) =>
    Math.max(
      1,
      Math.ceil(plainText(content).length / 500),
    );

  // カテゴリ一覧
  const categories = [
    "All",
    ...new Set(
      posts.flatMap((post) =>
        post.categories.map((c) => c.category.name),
      ),
    ),
  ];

  // 検索・絞り込み・並び替え
  const filteredPosts = posts
    .filter((post) => {
      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        post.title.toLowerCase().includes(keyword) ||
        plainText(post.content)
          .toLowerCase()
          .includes(keyword);

      const matchesCategory =
        selectedCategory === "All" ||
        post.categories.some(
          (c) => c.category.name === selectedCategory,
        );

      const matchesFavorite =
        !favoritesOnly || favorites.includes(post.id);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesFavorite
      );
    })
    .sort((a, b) => {
      if (sortOrder === "oldest") {
        return (
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
        );
      }

      if (sortOrder === "title") {
        return a.title.localeCompare(b.title, "ja");
      }

      return (
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );
    });

  return (
    <main className="min-h-screen bg-[#F0F6FC]">

      {/* トップページ */}
      <section className="border-b border-blue-100 bg-gradient-to-br from-white via-blue-50 to-blue-100 px-6 py-16 text-center">

        <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-blue-500">
          NEXT BLOG APP
        </p>

        <h1 className="text-5xl font-bold text-slate-800 sm:text-6xl">
          My Blog.
        </h1>

        <p className="mt-5 text-sm text-slate-500">
          記事の閲覧・検索ができるブログサイト
        </p>

        <div className="mx-auto mt-6 h-1 w-12 rounded-full bg-blue-400" />

        <a
          href="#posts"
          className="mt-7 inline-block rounded-full bg-slate-800 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          記事一覧を見る ↓
        </a>

      </section>

      <section
        id="posts"
        className="mx-auto max-w-6xl px-5 py-10 sm:px-8"
      >

        {/* 件数表示 */}
        <div className="mb-8 grid grid-cols-3 gap-3">

          <div className="rounded-2xl border border-blue-100 bg-white p-4 text-center shadow-sm">
            <p className="text-xs text-slate-500">
              投稿記事
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {posts.length}
            </p>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-white p-4 text-center shadow-sm">
            <p className="text-xs text-slate-500">
              カテゴリ
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {categories.length - 1}
            </p>
          </div>

          <div className="rounded-2xl border border-pink-100 bg-white p-4 text-center shadow-sm">
            <p className="text-xs text-slate-500">
              お気に入り
            </p>
            <p className="mt-2 text-3xl font-bold text-pink-500">
              {posts.filter((p) => favorites.includes(p.id)).length}
            </p>
          </div>

        </div>

        {/* 見出し */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-2xl font-bold text-slate-800">
            投稿記事一覧
          </h2>

          {/* 表示形式 */}
          <div className="flex rounded-xl border border-blue-100 bg-white p-1">

            <button
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              className={`rounded-lg px-3 py-2 text-sm transition ${
                viewMode === "grid"
                  ? "bg-blue-600 text-white"
                  : "text-slate-500"
              }`}
            >
              ▦ カード
            </button>

            <button
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={`rounded-lg px-3 py-2 text-sm transition ${
                viewMode === "list"
                  ? "bg-blue-600 text-white"
                  : "text-slate-500"
              }`}
            >
              ☰ リスト
            </button>

          </div>
        </div>

        {/* 検索エリア */}
        <div className="mb-6 space-y-5 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">

          <div className="flex flex-col gap-3 sm:flex-row">

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="記事を検索..."
              className="min-w-0 flex-1 rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <option value="newest">新着順</option>
              <option value="oldest">古い順</option>
              <option value="title">タイトル順</option>
            </select>

          </div>

          {/* カテゴリ */}
          <div className="flex flex-wrap gap-2">

            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  selectedCategory === category
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-blue-100 bg-blue-50 text-blue-700 hover:bg-blue-100"
                }`}
              >
                {category === "All" ? "すべて" : category}
              </button>
            ))}

          </div>

          {/* お気に入りのみ表示 */}
          <button
            onClick={() => setFavoritesOnly(!favoritesOnly)}
            aria-pressed={favoritesOnly}
            className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
              favoritesOnly
                ? "border-pink-500 bg-pink-500 text-white"
                : "border-pink-200 bg-pink-50 text-pink-500"
            }`}
          >
            ♥ お気に入りのみ表示
          </button>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">

            <p className="text-sm text-slate-500">
              {filteredPosts.length} 件 / 全 {posts.length} 件
            </p>

            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
                setSortOrder("newest");
                setFavoritesOnly(false);
              }}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              条件をリセット
            </button>

          </div>
        </div>

        {/* 記事一覧 */}
        {isLoading ? (
          <p className="animate-pulse py-16 text-center text-blue-500">
            読み込み中...
          </p>
        ) : error ? (
          <p className="rounded-xl border border-red-200 bg-white p-8 text-center text-red-500">
            {error}
          </p>
        ) : filteredPosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-12 text-center text-slate-500">
            記事が見つかりませんでした。
          </div>
        ) : (
          <div
            className={`grid gap-5 ${
              viewMode === "grid"
                ? "grid-cols-1 md:grid-cols-2"
                : "grid-cols-1"
            }`}
          >

            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col rounded-2xl border border-blue-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >

                {/* 投稿日・お気に入り */}
                <div className="mb-4 flex items-center justify-between">

                  <time className="text-xs text-slate-400">
                    {new Date(post.createdAt).toLocaleDateString("ja-JP")}
                  </time>

                  <button
                    onClick={() => toggleFavorite(post.id)}
                    aria-label={
                      favorites.includes(post.id)
                        ? "お気に入りを解除"
                        : "お気に入りに追加"
                    }
                    aria-pressed={favorites.includes(post.id)}
                    className={`rounded-full px-3 py-1 text-2xl transition hover:scale-110 ${
                      favorites.includes(post.id)
                        ? "bg-pink-50 text-pink-500"
                        : "bg-slate-50 text-slate-300 hover:text-pink-500"
                    }`}
                  >
                    {favorites.includes(post.id) ? "♥" : "♡"}
                  </button>

                </div>

                {/* カテゴリ */}
                <div className="mb-4 flex flex-wrap gap-2">
                  {post.categories.map((c) => (
                    <span
                      key={c.category.id}
                      className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600"
                    >
                      # {c.category.name}
                    </span>
                  ))}
                </div>

                <Link href={`/posts/${post.id}`}>

                  <h2 className="mb-3 text-xl font-bold text-slate-800 transition hover:text-blue-600">
                    {post.title}
                  </h2>

                  <p className="mb-4 line-clamp-3 text-sm leading-7 text-slate-500">
                    {plainText(post.content)}
                  </p>

                </Link>

                {/* 読了時間 */}
                <p className="mb-4 text-xs text-slate-400">
                  ◷ 約 {readingTime(post.content)} 分で読めます
                </p>

                {/* 記事詳細・URLコピー */}
                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">

                  <Link
                    href={`/posts/${post.id}`}
                    className="text-sm font-semibold text-blue-600 hover:underline"
                  >
                    記事を読む →
                  </Link>

                  <button
                    onClick={() => copyLink(post.id)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                  >
                    URLコピー
                  </button>

                </div>
              </article>
            ))}

          </div>
        )}
      </section>

      {/* 通知 */}
      {message && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 max-w-[90%] -translate-x-1/2 rounded-xl bg-slate-800 px-6 py-4 text-center text-sm text-white shadow-xl"
        >
          {message}
        </div>
      )}

      {/* ページトップボタン */}
      <button
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          })
        }
        aria-label="ページトップへ戻る"
        className="fixed bottom-6 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl text-white shadow-lg transition hover:-translate-y-1 hover:bg-blue-700"
      >
        ↑
      </button>

    </main>
  );
}
