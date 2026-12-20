import { redirect } from 'next/navigation';

// Landing page is the static Waybill design in public/waybill.html.
export default function Home() {
  redirect('/waybill.html');
}
