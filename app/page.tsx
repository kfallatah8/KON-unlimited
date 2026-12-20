import { isAuthed } from "@/lib/auth";
import Gate from "@/components/Gate";
import App from "@/components/App";

export const dynamic = "force-dynamic";

export default async function Page() {
  return (await isAuthed()) ? <App /> : <Gate />;
}
