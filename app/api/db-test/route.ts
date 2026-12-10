import { neon } from '@neondatabase/serverless'

export async function GET() {
  const sql = neon(process.env.DATABASE_URL!)
  const [result] = await sql`SELECT 1 AS connected`

  return Response.json(result)
}