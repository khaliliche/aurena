export async function POST(req) {
  const order = await req.json()
  console.log('NEW ORDER', JSON.stringify(order))
  // TODO Supabase: save order + send to delivery
  return Response.json({ ok: true })
}