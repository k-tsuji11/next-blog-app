
import type { Post } from "@/app/_types/Post";

const dummyPosts: Post[] = [
  {
    id: "24f932b8-231b-429b-b9dc-569f07ba16a7",
    createdAt: "2026-10-24T22:37:17.367Z",
    title: "投稿2",
    content: "夏は夜。<br/>月のころは...(略)",
    coverImage: {
      url: "https://w1980.blob.core.windows.net/pg3/cover-img-green.jpg",
      height: 768,
      width: 1365,
    },
    categories: [
      {
        id: "587ac4ab-92de-450c-9423-5e091d16ecb5",
        name: "TypeScript",
      },
    ],
  },
  {
    id: "36b7c693-4cce-4d73-afa3-acb54a404290",
    createdAt: "2026-10-22T11:22:34.684Z",
    title: "投稿1",
    content: "春はあけぼの。<br/>やうやう白くなりゆく...(略)",
    coverImage: {
      url: "https://w1980.blob.core.windows.net/pg3/cover-img-purple.jpg",
      height: 768,
      width: 1365,
    },
    categories: [
      {
        id: "587ac4ab-92de-450c-9423-5e091d16ecb5",
        name: "TypeScript",
      },
      {
        id: "5cf22131-bac8-4bd0-be8e-757cec2bcc9a",
        name: "React",
      },
    ],
  },
  {
    id: "46b7c693-4cce-4d73-afa3-acb54a404291",
    createdAt: "2026-10-20T10:00:00.000Z",
    title: "投稿3",
    content: "これは投稿3の内容です。",
    coverImage: {
      url: "https://w1980.blob.core.windows.net/pg3/cover-img-green.jpg",
      height: 768,
      width: 1365,
    },
    categories: [
      {
        id: "587ac4ab-92de-450c-9423-5e091d16ecb5",
        name: "TypeScript",
      },
    ],
  },
];

export default dummyPosts;
