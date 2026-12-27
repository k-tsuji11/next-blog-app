import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";

type RouteParams = {
  params: Promise<{ id: string }>;
};

type RequestBody = {
  title: string;
  content: string;
  coverImageURL: string;
  categoryIds: string[];
};

// 投稿記事の更新 (PUT)
export const PUT = async (req: NextRequest, { params }: RouteParams) => {
  try {
    const { id } = await params;
    const requestBody: RequestBody = await req.json();
    const { title, content, coverImageURL, categoryIds } = requestBody;

    // 指定されたカテゴリが存在するか確認
    const categories = await prisma.category.findMany({
      where: { id: { in: categoryIds } },
    });
    if (categories.length !== categoryIds.length) {
      return NextResponse.json(
        { error: "指定されたカテゴリのいくつかが存在しません" },
        { status: 400 },
      );
    }

    // 記事の更新と中間テーブルの付け替え（1つのトランザクションとして実行）
    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        title,
        content,
        coverImageURL,
        categories: {
          deleteMany: {}, // 既存の紐付けを全削除
          create: categoryIds.map((categoryId) => ({
            categoryId,
          })),
        },
      },
    });

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "投稿記事の変更に失敗しました" },
      { status: 500 },
    );
  }
};

// 投稿記事の削除 (DELETE)
export const DELETE = async (req: NextRequest, { params }: RouteParams) => {
  try {
    const { id } = await params;

    const deletedPost = await prisma.post.delete({
      where: { id },
    });

    return NextResponse.json({
      msg: `「${deletedPost.title}」を削除しました。`,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "投稿記事の削除に失敗しました" },
      { status: 500 },
    );
  }
};