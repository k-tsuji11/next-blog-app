
"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Category = {
  id: string;
  name: string;
};

export default function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [currentName, setCurrentName] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) throw new Error("取得失敗");

      const data: Category[] = await res.json();
      setCategories(data);

      const target = data.find((c) => c.id === id);

      if (target) {
        setCurrentName(target.name);
        setEditName(target.name);
      } else {
        setCurrentName(null);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [id]);

  const isDuplicate = categories.some(
    (c) => c.id !== id && c.name === editName.trim(),
  );

  const isValidLength =
    editName.trim().length >= 2 && editName.trim().length <= 16;

  const isValid =
    isValidLength && !isDuplicate && editName.trim() !== currentName;

  // カテゴリ名の変更
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName.trim() }),
      });

      if (!res.ok) throw new Error("更新失敗");

      await fetchCategories();
      alert("カテゴリ名を変更しました");
    } catch (error) {
      console.error(error);
      alert("カテゴリ名の変更に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  // カテゴリの削除
  const handleDelete = async () => {
    if (!confirm(`カテゴリ「${currentName}」を削除しますか？`)) return;

    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("削除失敗");

      router.push("/admin/categories");
    } catch (error) {
      console.error(error);
      alert("削除に失敗しました");
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#EFF6FF]">
        <p className="animate-pulse font-semibold text-blue-500">
          読み込み中...
        </p>
      </main>
    );
  }

  if (currentName === null) {
    return (
      <main className="min-h-screen bg-[#EFF6FF] p-6">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-6 text-red-600 shadow-sm">
          カテゴリが存在しないか、取得に失敗しました。
        </div>
      </main>
    );
  }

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
            EDIT CATEGORY
          </p>

          <h1 className="text-3xl font-bold text-slate-800">
            カテゴリの編集
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            カテゴリ名の変更や削除ができます。
          </p>

          <div className="mt-4 h-1 w-16 rounded-full bg-blue-400" />
        </div>

        {/* 編集カード */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">

          <h2 className="mb-4 text-lg font-bold text-slate-800">
            カテゴリ情報
          </h2>

          <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="mb-2 text-xs font-semibold text-blue-500">
              現在のカテゴリ名
            </p>

            <p className="text-lg font-bold text-slate-800">
              # {currentName}
            </p>
          </div>

          <form onSubmit={handleUpdate} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                新しいカテゴリ名
              </label>

              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="カテゴリ名を入力"
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                disabled={isSubmitting}
              />

              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>2文字以上16文字以内</span>
                <span>{editName.trim().length} / 16</span>
              </div>

              {editName && !isValidLength && (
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
              disabled={!isValid || isSubmitting}
              className="w-full rounded-xl bg-blue-600 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSubmitting ? "処理中..." : "変更を保存"}
            </button>
          </form>
        </div>

        {/* 削除カード */}
        <div className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-red-600">
            カテゴリの削除
          </h2>

          <p className="mb-5 mt-2 text-sm text-slate-500">
            不要になったカテゴリを削除できます。
            削除する前に内容を確認してください。
          </p>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-red-200 bg-red-50 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-100 active:scale-95 disabled:opacity-50"
          >
            カテゴリを削除
          </button>
        </div>

      </div>
    </main>
  );
}
