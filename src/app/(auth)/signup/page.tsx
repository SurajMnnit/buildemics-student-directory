import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { AuthForm } from "../AuthForm";
import { signup } from "../actions";

export const metadata = { title: "Create profile", robots: { index: false } };

export default async function SignupPage() {
  if (await getUserId()) redirect("/me");
  return <AuthForm mode="signup" action={signup} />;
}
