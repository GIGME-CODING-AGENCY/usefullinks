import { NextResponse } from 'next/server';
import db from '../../../../lib/mongodb';
import User from '../../../../models/User';

export async function GET(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    await db;
    const { userId } = await params;
    const user = await User.findById(userId).select('-password');

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    await db;
    const { userId } = await params;
    const body = await request.json();

    // Basic allowed fields
    const allowed: any = {};
    if (body.name) allowed.name = body.name;
    if (body.avatar) allowed.avatar = body.avatar;

    if (Object.keys(allowed).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    const user = await User.findByIdAndUpdate(userId, { $set: allowed }, { new: true }).select('-password');
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    return NextResponse.json({ user });
  } catch (error: any) {
    console.error('[USER PATCH] Error:', error);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}
