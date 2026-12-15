import Link from "next/link";
import { Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="py-20 text-center">
      <h1 className="text-3xl font-bold leading-[2]">یہ صفحہ موجود نہیں</h1>
      <p className="mt-3 text-muted">ہو سکتا ہے لنک غلط ہو یا صفحہ ہٹا دیا گیا ہو۔</p>
      <Link href="/" className="mt-6 inline-block underline">
        ہوم پیج پر جائیں
      </Link>
    </Container>
  );
}
