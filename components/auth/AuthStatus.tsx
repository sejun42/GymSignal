"use client";

import Image from "next/image";
import { LogIn, LogOut } from "lucide-react";
import { signIn, signOut, useSession } from "next-auth/react";

export function AuthStatus() {
  const { data: session, status } = useSession();
  const isLoading = status === "loading";
  const isSignedIn = status === "authenticated" && session?.user;

  if (isSignedIn) {
    return (
      <div className="flex items-center gap-2">
        {session.user?.image ? (
          <Image
            src={session.user.image}
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded-full border border-zinc-200 bg-zinc-100"
            unoptimized
          />
        ) : null}
        <button
          type="button"
          onClick={() => signOut()}
          className="inline-flex h-9 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
        >
          <LogOut size={14} />
          로그아웃
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => signIn("google")}
      disabled={isLoading}
      className="inline-flex h-9 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 text-xs font-bold text-zinc-700 hover:bg-zinc-50 disabled:cursor-wait disabled:opacity-60"
    >
      <LogIn size={14} />
      Google 로그인
    </button>
  );
}
