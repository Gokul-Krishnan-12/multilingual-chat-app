import { auth } from "@/auth";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.backendToken) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body = await req.json();

  const res = await fetch(
    `${process.env.BACKEND_URL}/api/v1/conversations`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.backendToken}`,
      },
      body: JSON.stringify(body),
    }
  );

  const data = await res.json();
  return Response.json(data);
}
