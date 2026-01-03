import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import ChatLayout from "@/src/components/ChatLayout";

export default async function Home() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  const cookieStore = await cookies();
  const allCookies = cookieStore.toString();

  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/users`, {
    headers: {
      "Cookie": allCookies,
    },
  });

   if (!res.ok) {
    throw new Error("Failed to fetch users");
  }

  const users = await res.json();

  return (
    <div className="h-screen p-2
      bg-gray-100 dark:bg-[#b4abd1] transition-colors ">

      <div className="h-full
        rounded-2xl flex flex-col md:flex-row
        shadow-xl
        bg-white dark:bg-[#1e1f25]">

        <ChatLayout
              users={users}
              currentUserEmail={session?.user?.email}
            />
      </div>
    </div>
  );
}


// import { auth } from "@/auth";
// import { redirect } from "next/navigation";
// import { fetchUsers } from "@/src/server/users";
// import ChatLayout from "@/src/components/ChatLayout";

// export default async function Home() {
//   const session = await auth();

//   if (!session) {
//     redirect("/login");
//   }

//   const users = await fetchUsers();

//   return (
//     <div className="h-screen p-2
//       bg-gray-100 dark:bg-[#b4abd1] transition-colors ">

//       <div className="h-full
//         rounded-2xl flex flex-col md:flex-row
//         shadow-xl
//         bg-white dark:bg-[#1e1f25]">

//         <ChatLayout
//               users={users}
//               currentUserEmail={session?.user?.email}
//             />
//       </div>
//     </div>
//   );
// }
