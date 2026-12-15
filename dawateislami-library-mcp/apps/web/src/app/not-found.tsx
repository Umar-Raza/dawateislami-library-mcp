import { ButtonLink, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="py-20 text-center">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Page not found</h1>
      <ButtonLink href="/">Go to home page</ButtonLink>
    </Container>
  );
}
