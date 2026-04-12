const NotFound = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-bold text-primary">404</h1>
        <p className="text-xl text-muted-foreground">Страница не найдена</p>
        <a href="/" className="inline-block mt-4 text-primary underline hover:no-underline">
          Вернуться на главную
        </a>
      </div>
    </div>
  );
};

export default NotFound;
