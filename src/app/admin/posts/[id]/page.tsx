
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Category = {
  id: string;
  name: string;
};

type Post = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  categories: {
    category: {
      id: string;
      name: string;
    };
  }[];
};

const Page: React.FC = () => {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverImageURL, setCoverImageURL] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  // 投稿記事とカテゴリを取得
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, categoryRes] = await Promise.all([
          fetch(`/api/posts/${id}`),
          fetch("/api/categories"),
        ]);

        if (!postRes.ok || !categoryRes.ok) {
          throw new Error("データの取得に失敗しました");
        }

        const post: Post = await postRes.json();
        const categoryData: Category[] = await categoryRes.json();

        setTitle(post.title);
        setContent(post.content);
        setCoverImageURL(post.coverImageURL);
        setCategories(categoryData);

        setCategoryIds(
          post.categories.map((item) => item.category.id)
        );
      } catch (error) {
        console.error(error);
        setMessage("投稿記事を取得できませんでした");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  // カテゴリの選択・解除
  const toggleCategory = (categoryId: string) => {
    setCategoryIds((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId]
    );
  };

  // 投稿記事を更新
  const updatePost = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      setMessage("タイトルと本文を入力してください");
      return;
    }

    setIsSaving(true);
    setMessage("");

    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          content,
          coverImageURL,
          categoryIds,
        }),
      });

      if (!res.ok) throw new Error("更新に失敗しました");

      setMessage("投稿記事を更新しました");
    } catch (error) {
      console.error(error);
      setMessage("投稿記事の更新に失敗しました");
    } finally {
      setIsSaving(false);
    }
  };

  // 投稿記事を削除
  const deletePost = async () => {
    if (!window.confirm("この記事を削除しますか？")) return;

    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("削除に失敗しました");

      router.push("/admin/posts");
    } catch (error) {
      console.error(error);
      setMessage("投稿記事を削除できませんでした");
    }
  };

  if (isLoading) {
    return <p className="p-4">読み込み中...</p>;
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-bold">投稿記事の編集</h1>
        <p className="mt-1 text-sm text-gray-500">
          投稿記事の内容を変更できます。
        </p>
      </div>

      {message && (
        <p className="rounded bg-blue-50 p-3 text-blue-700">
          {message}
        </p>
      )}

      <form onSubmit={updatePost} className="space-y-5">
        <div className="space-y-2">
          <label className="block font-semibold">
            タイトル
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded border p-3"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="block font-semibold">
            本文
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            className="w-full rounded border p-3"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="block font-semibold">
            カバー画像URL
          </label>
          <input
            type="url"
            value={coverImageURL}
            onChange={(e) => setCoverImageURL(e.target.value)}
            className="w-full rounded border p-3"
          />

          {coverImageURL && (
            <img
              src={coverImageURL}
              alt="カバー画像"
              className="max-h-52 rounded border object-contain"
            />
          )}
        </div>

        <div className="space-y-3">
          <p className="font-semibold">カテゴリ</p>

          {categories.length === 0 ? (
            <p className="text-sm text-gray-500">
              カテゴリがありません。
            </p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <label
                  key={category.id}
                  className="flex cursor-pointer items-center gap-2 rounded border p-3"
                >
                  <input
                    type="checkbox"
                    checked={categoryIds.includes(category.id)}
                    onChange={() => toggleCategory(category.id)}
                  />
                  {category.name}
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded bg-blue-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            {isSaving ? "保存中..." : "変更を保存"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/admin/posts")}
            className="rounded border px-6 py-3"
          >
            一覧に戻る
          </button>
        </div>
      </form>

      <div className="border-t pt-5">
        <button
          onClick={deletePost}
          className="rounded bg-red-600 px-6 py-3 text-white"
        >
          この記事を削除
        </button>
      </div>
    </main>
  );
};

export default Page;
