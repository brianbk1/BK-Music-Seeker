// Same feed at /feed.xml.
import { GET as feed } from "../feed/route";
export const dynamic = "force-static";
export const revalidate = 3600;
export const GET = feed;
