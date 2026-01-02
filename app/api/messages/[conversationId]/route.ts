import { auth } from "@/auth";

export async function GET(
  _req: Request,
  { params }: { params: { conversationId: string } }
) {
    console.log("Fetching messages for conversation:", params.conversationId);
  const session = await auth();

  if (!session?.backendToken) {
    return new Response("Unauthorized", { status: 401 });
  }

  const res = await fetch(
    `${process.env.BACKEND_URL}/api/v1/messages/${params.conversationId}`,
    {
      headers: {
        Authorization: `Bearer ${session.backendToken}`,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    return new Response("Failed to fetch messages", {
      status: res.status,
    });
  }

  console.log(res)
  const data = await res.json();
  return Response.json(data);
}
