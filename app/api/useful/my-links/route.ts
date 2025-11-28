import { NextResponse } from "next/server";
import db from "@/lib/mongodb";
import UsefulItem from "@/models/UsefulItem";
import { getUserFromCookie } from "@/lib/server-auth";

export async function GET(request: Request) {
  try {
    const userId = await getUserFromCookie(request);
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    await db;

    const items = await UsefulItem.find({ userId })
      .sort({ createdAt: -1 })
      .populate("comments");

    return NextResponse.json(items);
  } catch (error) {
    console.error("Error fetching user links:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
