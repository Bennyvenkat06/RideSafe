import { redirect } from "next/navigation";
import { categories, type Category } from "../../lib/domain";
import { AssistanceDesk } from "../../components/assistance";
export const metadata = { title: "Find assistance" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  if (!categories.includes(category as Category)) redirect("/");
  return <AssistanceDesk category={category as Category} />;
}
