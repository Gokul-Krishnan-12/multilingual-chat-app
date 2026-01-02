import { auth } from "@/auth";

export async function fetchUsers() {
  const session = await auth();

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/users`,
    {
      headers: {
        Authorization: `Bearer ${session.backendToken}`,
     },
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch users");
  }

  return res.json();
}
