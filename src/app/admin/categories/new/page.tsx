
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Category = {
  id: string;
  name: string;
};

export default function NewCategoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) throw new Error("カテゴリの取得に失敗しました");

      const data: Category[] = await res.json();
      setCategories(data);
    } catch (error) {
      console.error(error);
      setMessage("カテゴリの取得に失敗しました");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // 入力内容のチェック
  const isDuplicate = categories.some(
    (c) => c.name === newCategoryName.trim(),
  );

  const isValidLength =
    newCategoryName.trim().length >= 2 &&
    newCategoryName.trim().length <= 16;

  const isValid = isValidLength && !isDuplicate;

  // カテゴリの新規作成
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValid || isSubmitting || isLoading) return;

    setIsSubmitting(true);
    setMessage("");

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCategoryName.trim(),
        }),
      });

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }

      setMessage(`「${newCategoryName.trim()}」を作成しました！`);
      setNewCategoryName("");
      setIsLoading(true);

      await fetchCategories();
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `カテゴリの作成に失敗しました\n${error.message}`
          : "予期せぬエラーが発生しました";

      console.error(errorMsg);
      window.alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#EFF6FF] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-2xl space-y-6">

        {/* 戻るリンク */}
        <Link
          href="/admin/categories"
          className="inline-block text-sm font-semibold text-blue-600 transition hover:text-blue-800"
        >
          ← カテゴリ一覧に戻る
        </Link>

        {/* ページタイトル */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <p className="mb-2 text-sm font-semibold tracking-widest text-blue-500">
            NEW CATEGORY
          </p>

          <h1 className="text-3xl font-bold text-slate-800">
            カテゴリの新規作成
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            投稿記事を整理するためのカテゴリを追加できます。
          </p>

          <div className="mt-4 h-1 w-16 rounded-full bg-blue-400" />
        </div>

        {/* メッセージ */}
        {message && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm font-medium text-blue-700">
            {message}
          </div>
        )}

        {/* 新規作成フォーム */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">

          <h2 className="mb-5 text-lg font-bold text-slate-800">
            新しいカテゴリ
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                カテゴリ名
              </label>

              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="例：Fashion、Lifestyle"
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                disabled={isSubmitting}
              />

              {/* 文字数表示 */}
              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>2文字以上16文字以内</span>
                <span>{newCategoryName.trim().length} / 16</span>
              </div>

              {newCategoryName && !isValidLength && (
                <p className="mt-2 text-sm text-red-500">
                  2文字以上16文字以内で入力してください。
                </p>
              )}

              {isDuplicate && (
                <p className="mt-2 text-sm text-red-500">
                  同じ名前のカテゴリが既に存在します。
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={!isValid || isSubmitting || isLoading}
              className="w-full rounded-xl bg-blue-600 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSubmitting ? "作成中..." : "＋ カテゴリを作成"}
            </button>
          </form>
        </div>

        {/* 既存カテゴリ一覧 */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">

          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">
              登録済みカテゴリ
            </h2>

            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
              {categories.length} 件
            </span>
          </div>

          <p className="mb-5 text-sm text-slate-500">
            カテゴリをクリックすると編集できます。
          </p>

          {isLoading ? (
            <p className="animate-pulse py-5 text-center text-blue-500">
              読み込み中...
            </p>
          ) : categories.length === 0 ? (
            <p className="rounded-xl border border-dashed border-blue-200 bg-blue-50 p-6 text-center text-slate-500">
              カテゴリが登録されていません。
            </p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/admin/categories/${cat.id}`}
                  className="rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition duration-200 hover:-translate-y-1 hover:border-blue-400 hover:bg-blue-100 hover:shadow-md"
                >
                  # {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}

