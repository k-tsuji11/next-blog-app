
"use client";

import { useEffect, useState } from "react";

type Category = {
  id: string;
  name: string;
};

const Page: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [message, setMessage] = useState("");

  // カテゴリ一覧を取得
  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (!res.ok) throw new Error("取得に失敗しました");

      const data: Category[] = await res.json();
      setCategories(data);
    } catch (error) {
      console.error(error);
      setMessage("カテゴリを取得できませんでした");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // 編集開始
  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setMessage("");
  };

  // カテゴリ名を更新
  const updateCategory = async (id: string) => {
    if (!editName.trim()) {
      setMessage("カテゴリ名を入力してください");
      return;
    }

    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: editName.trim(),
        }),
      });

      if (!res.ok) throw new Error("更新に失敗しました");

      setEditingId(null);
      setMessage("カテゴリを更新しました");
      await fetchCategories();
    } catch (error) {
      console.error(error);
      setMessage("カテゴリの更新に失敗しました");
    }
  };

  // カテゴリを削除
  const deleteCategory = async (id: string, name: string) => {
    if (!window.confirm(`「${name}」を削除しますか？`)) return;

    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("削除に失敗しました");

      setMessage("カテゴリを削除しました");
      await fetchCategories();
    } catch (error) {
      console.error(error);
      setMessage("カテゴリを削除できませんでした");
    }
  };

  return (
    <main className="min-h-screen bg-[#EFF6FF] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-3xl space-y-6">

        {/* ページタイトル */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <p className="mb-2 text-sm font-semibold tracking-widest text-blue-500">
            ADMINISTRATION
          </p>
          <h1 className="text-3xl font-bold text-slate-800">
            カテゴリ管理
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            登録されているカテゴリの編集・削除ができます。
          </p>
          <div className="mt-4 h-1 w-16 rounded-full bg-blue-400" />
        </div>

        {/* メッセージ */}
        {message && (
          <p className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm font-medium text-blue-700">
            {message}
          </p>
        )}

        {/* カテゴリ一覧 */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">
              カテゴリ一覧
            </h2>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
              {categories.length} 件
            </span>
          </div>

          {isLoading ? (
            <p className="py-8 text-center text-slate-500">
              読み込み中...
            </p>
          ) : categories.length === 0 ? (
            <p className="rounded-xl border border-dashed border-blue-200 bg-blue-50 p-6 text-center text-slate-500">
              カテゴリが登録されていません。
            </p>
          ) : (
            <div className="space-y-3">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-slate-50 p-4 transition duration-200 hover:-translate-y-1 hover:border-blue-300 hover:bg-white hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                >
                  {editingId === category.id ? (
                    <>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="min-w-0 flex-1 rounded-xl border-2 border-blue-200 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                        placeholder="カテゴリ名を入力"
                      />

                      <div className="flex gap-2">
                        <button
                          onClick={() => updateCategory(category.id)}
                          className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-95"
                        >
                          保存
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="rounded-xl border border-slate-200 bg-white px-5 py-2 font-semibold text-slate-600 transition hover:bg-slate-100"
                        >
                          戻る
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-lg text-blue-600">
                          #
                        </span>
                        <span className="font-semibold text-slate-800">
                          {category.name}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(category)}
                          className="rounded-xl border border-blue-200 bg-blue-100 px-5 py-2 font-semibold text-blue-700 transition hover:bg-blue-200 active:scale-95"
                        >
                          編集
                        </button>

                        <button
                          onClick={() =>
                            deleteCategory(category.id, category.name)
                          }
                          className="rounded-xl border border-red-200 bg-red-50 px-5 py-2 font-semibold text-red-600 transition hover:bg-red-100 active:scale-95"
                        >
                          削除
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
};

export default Page;
