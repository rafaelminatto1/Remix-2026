import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { patientSessions } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patientId');

    try {
        let query = db.select().from(patientSessions);
        if (patientId) {
            // @ts-ignore
            query = query.where(eq(patientSessions.patientId, patientId));
        }
        const sessions = await query;
        return NextResponse.json(sessions);
    } catch (error) {
        console.error('Error fetching sessions:', error);
        return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        
        // Basic validation
        if (!body.patientId || !body.date) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const newSession = await db.insert(patientSessions)
            .values({
                patientId: body.patientId,
                date: new Date(body.date),
                notes: body.notes,
                painMap: body.painMap,
                exercises: body.homeCareExercises,
                clinicalTests: body.clinicalTests,
            } as any).returning();

        return NextResponse.json(newSession[0], { status: 201 });
    } catch (error) {
        console.error('Error creating session:', error);
        return NextResponse.json({ error: 'Failed to create session' }, { status: 500 });
    }
}
