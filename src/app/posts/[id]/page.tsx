"use client";

import { useState, useEffect, use } from "react";
import Image from "next/image";

type PostDetail = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: string;
  categories: {
    category: {
      id: string;
      name: string;
    };
  }[];
};

export default function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [post, setPost] = useState<PostDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/posts/${id}`, { cache: "no-store" });
        if (!res.ok) throw new Error("記事が見つかりません");
        const data: PostDetail = await res.json();
        setPost(data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  if (isLoading) return <div className="p-6">読み込み中...</div>;
  if (!post) return <div className="p-6">記事が見つかりませんでした。</div>;

  return (
    <main className="max-w-3xl mx-auto p-6">
      <div className="relative w-full h-64 mb-6">
        <Image
          src={post.coverImageURL}
          alt={post.title}
          fill
          className="object-cover rounded-lg"
        />
      </div>

      <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
        <time>{new Date(post.createdAt).toLocaleDateString("ja-JP")}</time>
        <div className="flex gap-2">
          {post.categories.map((c) => (
            <span
              key={c.category.id}
              className="border border-blue-500 text-blue-600 px-2 py-0.5 rounded text-xs"
            >
              {c.category.name}
            </span>
          ))}
        </div>
      </div>

      <h1 className="text-3xl font-bold mb-6">{post.title}</h1>

      <div
        className="prose max-w-none leading-relaxed"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </main>
  );
}