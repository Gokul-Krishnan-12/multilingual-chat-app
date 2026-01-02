'use client';
import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      className="w-full py-2 px-4 text-left text-gray-900 dark:text-white 
                 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md cursor-pointer"
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      Logout
    </button>
  );
}
