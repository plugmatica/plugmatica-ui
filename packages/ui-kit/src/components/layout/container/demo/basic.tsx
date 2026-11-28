import { Container } from "@plugmatica/ui-kit";

/** A realistic content composition, not a second size-selector example. */
export default function BasicContainerDemo() {
  return (
    <section aria-label="Centered article preview" className="rounded-lg bg-muted/30 py-3">
      <Container className="rounded-lg border bg-background">
        <article className="space-y-3">
          <header>
            <p className="text-sm text-muted-foreground">Product guide · Sample article</p>
            <h3 className="text-lg font-semibold">A readable, centered article</h3>
          </header>
          <p className="text-sm">
            Container centers a content region, applies the default lg maximum width,
            and keeps its horizontal gutters responsive. The children keep their own semantics.
          </p>
          <details className="rounded border p-3 text-sm">
            <summary className="cursor-pointer font-medium">Show the article notes</summary>
            <p className="mt-2 text-muted-foreground">
              This is a native, keyboard-operable disclosure inside Container. The
              Container itself is a div, not a landmark or interactive control.
            </p>
          </details>
        </article>
      </Container>
    </section>
  );
}
