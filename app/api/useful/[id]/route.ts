export const runtime = 'nodejs'

import { NextResponse } from 'next/server'
import db from '@/lib/mongodb'
import UsefulItem from '@/models/UsefulItem'
import { getUserFromCookie } from '@/lib/server-auth'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await db
    const item = await UsefulItem.findById(id).lean()
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ item })
  } catch (e: any) {
    return NextResponse.json({ error: 'Failed to fetch item', details: String(e?.message || e) }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = await getUserFromCookie(request);
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await request.json();
    await db;

    // Find the item and verify ownership
    const item = await UsefulItem.findById(id);
    if (!item) {
      return new NextResponse("Item not found", { status: 404 });
    }

    if (item.userId.toString() !== userId) {
      return new NextResponse("Unauthorized", { status: 403 });
    }

    // Update the item
    const updatedItem = await UsefulItem.findByIdAndUpdate(
      id,
      {
        $set: {
          title: body.title,
          url: body.url,
          description: body.description,
          category: body.category,
        },
      },
      { new: true }
    );

    return NextResponse.json(updatedItem);
  } catch (error) {
    console.error("Error updating link:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = await getUserFromCookie(request);
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    await db;

    // Find the item and verify ownership
    const item = await UsefulItem.findById(id);
    if (!item) {
      return new NextResponse("Item not found", { status: 404 });
    }

    if (item.userId.toString() !== userId) {
      return new NextResponse("Unauthorized", { status: 403 });
    }

    // Delete the item
    await UsefulItem.findByIdAndDelete(id);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting link:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
