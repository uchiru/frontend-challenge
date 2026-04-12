import { Cat } from "lucide-react";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
      <div className="container flex h-14 items-center gap-3">
        <Cat className="h-7 w-7 text-primary" />
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Кошачий Pinterest
        </h1>
      </div>
    </header>
  );
}
