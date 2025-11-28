import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/mongodb';
import UsefulItem from '@/models/UsefulItem';
import { getSession } from '@/lib/server-auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
  await db
    const { id } = await params;
    const usefulItem = await UsefulItem.findById(id).populate(
      'comments.user',
      'name email'
    );
    if (!usefulItem) {
      return NextResponse.json(
        { message: 'Useful item not found' },
        { status: 404 }
      );
    }
    // Map 'comment' field to 'text' for frontend
    const commentsWithText = usefulItem.comments.map((c: any) => ({
      _id: c._id,
      text: c.comment,
      user: c.user,
      createdAt: c.createdAt
    }));
    return NextResponse.json(commentsWithText);
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { text } = await request.json();
    if (!text) {
      return NextResponse.json(
        { message: 'Comment text is required' },
        { status: 400 }
      );
    }

  await db
    const { id } = await params;
    const usefulItem = await UsefulItem.findById(id);
    if (!usefulItem) {
      return NextResponse.json(
        { message: 'Useful item not found' },
        { status: 404 }
      );
    }

    const newComment = {
      user: session.user.id,
      comment: text,
      createdAt: new Date(),
    };

    usefulItem.comments.push(newComment);
    await usefulItem.save();

    // Populate user details for the new comment before sending it back
    const populatedComment = {
      _id: usefulItem.comments[usefulItem.comments.length - 1]._id,
      text: text,
      user: {
        _id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      },
      createdAt: newComment.createdAt,
    };

    return NextResponse.json(populatedComment, { status: 201 });
  } catch (error) {
    console.error('Error adding comment:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const commentId = searchParams.get('commentId');

    if (!commentId) {
      return NextResponse.json(
        { message: 'Comment ID is required' },
        { status: 400 }
      );
    }

    await db;
    const { id } = await params;
    const usefulItem = await UsefulItem.findById(id);
    if (!usefulItem) {
      return NextResponse.json(
        { message: 'Useful item not found' },
        { status: 404 }
      );
    }

    const comment = usefulItem.comments.id(commentId);
    if (!comment) {
      return NextResponse.json(
        { message: 'Comment not found' },
        { status: 404 }
      );
    }

    if (comment.user.toString() !== session.user.id) {
      return NextResponse.json(
        { message: 'Not authorized to delete this comment' },
        { status: 403 }
      );
    }

    comment.deleteOne();
    await usefulItem.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}