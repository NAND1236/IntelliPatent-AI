import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const authorization = request.headers.get('authorization')
    
    if (!authorization || !authorization.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const token = authorization.substring(7)
    
    // TODO: Implement actual token validation
    // Mock validation
    if (!token || !token.startsWith('mock-jwt-token-')) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    // Mock user data
    const user = {
      id: '1',
      email: 'demo@patentsight.ai',
      firstName: 'Demo',
      lastName: 'User',
      role: 'user',
      createdAt: '2024-01-01T00:00:00Z'
    }

    return NextResponse.json({
      success: true,
      user
    })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}