
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Post = {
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

const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/posts");

      if (!res.ok) throw new Error("取得に失敗しました");

      const data: Post[] = await res.json();
      setPosts(data);
    } catch (error) {
      console.error(error);
      setMessage("投稿記事を取得できませんでした");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // 投稿記事を削除
  const deletePost = async (id: string, title: string) => {
    if (!window.confirm(`「${title}」を削除しますか？`)) return;

    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("削除に失敗しました");

      setMessage("投稿記事を削除しました");
      await fetchPosts();
    } catch (error) {
      console.error(error);
      setMessage("投稿記事を削除できませんでした");
    }
  };

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-bold">投稿記事管理</h1>
        <p className="mt-1 text-sm text-gray-500">
          登録されている投稿記事の一覧です。
        </p>
      </div>

      {message && (
        <p className="rounded bg-blue-50 p-3 text-blue-700">
          {message}
        </p>
      )}

      {isLoading ? (
        <p>読み込み中...</p>
      ) : posts.length === 0 ? (
        <p className="rounded border p-4 text-gray-500">
          投稿記事がありません。
        </p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="space-y-3 rounded-lg border p-4 shadow-sm"
            >
              <h2 className="text-lg font-bold">{post.title}</h2>

              <p className="text-sm text-gray-500">
                投稿日：
                {new Date(post.createdAt).toLocaleDateString("ja-JP")}
              </p>

              <div className="flex flex-wrap gap-2">
                {post.categories.map((item) => (
                  <span
                    key={item.category.id}
                    className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700"
                  >
                    {item.category.name}
                  </span>
                ))}
              </div>

              <p className="line-clamp-2 text-sm text-gray-600">
                {post.content.replace(/<[^>]*>/g, "")}
              </p>

              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="rounded bg-blue-600 px-4 py-2 text-white"
                >
                  編集
                </Link>

                <button
                  onClick={() => deletePost(post.id, post.title)}
                  className="rounded bg-red-600 px-4 py-2 text-white"
                >
                  削除
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default Page;
