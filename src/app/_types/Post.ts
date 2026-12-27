
import type { Category } from "./Category";
import type { CoverImage } from "./CoverImage";

export interface Post {
  id: string;
  createdAt: string;
  title: string;
  content: string;
  coverImage: CoverImage;
  categories: Category[];
}
