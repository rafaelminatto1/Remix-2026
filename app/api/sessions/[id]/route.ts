import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { patientSessions } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: Request, { params }: { params: { id: string } }) {
    try {
        const session = await db.select().from(patientSessions).where(eq(patientSessions.id, params.id)).limit(1);
        
        if (session.length === 0) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        return NextResponse.json(session[0]);
    } catch (error) {
        console.error('Error fetching session:', error);
        return NextResponse.json({ error: 'Failed to fetch session' }, { status: 500 });
    }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
    try {
        const body = await request.json();

        const updatedSession = await db.update(patientSessions)
            .set({
                date: body.date ? new Date(body.date) : undefined,
                notes: body.notes,
                painMap: body.painMap,
                exercises: body.homeCareExercises,
                clinicalTests: body.clinicalTests,
                updatedAt: new Date(),
            } as any)
            .where(eq(patientSessions.id, params.id))
            .returning();

        if (updatedSession.length === 0) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        return NextResponse.json(updatedSession[0]);
    } catch (error) {
        console.error('Error updating session:', error);
        return NextResponse.json({ error: 'Failed to update session' }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    try {
        const deletedSession = await db.delete(patientSessions)
            .where(eq(patientSessions.id, params.id))
            .returning();

        if (deletedSession.length === 0) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Session deleted successfully' });
    } catch (error) {
        console.error('Error deleting session:', error);
        return NextResponse.json({ error: 'Failed to delete session' }, { status: 500 });
    }
}
