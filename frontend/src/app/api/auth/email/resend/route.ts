import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../[...nextauth]/route';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session) {
            return NextResponse.json(
                { message: 'Unauthorized' },
                { status: 401 }
            );
        }

        const response = await fetch('http://localhost:3002/v1/security/email/resend', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.user.accessToken}`,
            },
        });

        const data = await response.json();

        if (!response.ok) {
            return NextResponse.json(
                { 
                    message: data.message || 'Failed to resend verification email' 
                }, 
                { status: response.status }
            );
        }

        return NextResponse.json({
            message: 'Verification email sent successfully'
        });
    } catch (error) {
        console.error('Resend verification email error:', error);
        return NextResponse.json(
            { message: 'Failed to resend verification email' },
            { status: 500 }
        );
    }
}
