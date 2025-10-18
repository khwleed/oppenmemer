import { NextRequest, NextResponse } from 'next/server';
import { getData } from '@/lib/storage';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const memeData = await getData(`meme:${id}`);

    if (!memeData) {
      return NextResponse.json(
        { error: 'Meme not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(memeData);
  } catch (error) {
    console.error('Error fetching meme:', error);
    return NextResponse.json(
      { error: 'Failed to fetch meme' },
      { status: 500 }
    );
  }
}
