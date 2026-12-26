import { queryAll, queryOne } from "@/lib/db";
import HomeView from "@/components/HomeView";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const event = (await queryOne("SELECT * FROM event_settings WHERE id = 1")) as never;
  const categories = (await queryAll(
    "SELECT * FROM race_categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
  )) as never[];
  const announcements = (await queryAll(
    "SELECT id, title, body, priority FROM announcements WHERE published = 1 ORDER BY id DESC LIMIT 3"
  )) as never[];

  return <HomeView event={event} categories={categories} announcements={announcements} />;
}
