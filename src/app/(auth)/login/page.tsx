import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { AuthForm } from "../AuthForm";
import { login } from "../actions";

export const metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getUserId()) redirect("/me");
  const { next } = await searchParams;
  return <AuthForm mode="login" action={login} next={next} />;
}
