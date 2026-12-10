import { useEffect } from "react";
import { ErrorScreen } from "../../components/common/ErrorScreen/ErrorScreen";
import { portfolio } from "../../config/portfolio";

export function RouteErrorPage() {
  const statusCode = 500;
  const message = "This page could not be loaded. Please try again.";

  useEffect(() => {
    document.title = `${statusCode} — ${portfolio.firstName} ${portfolio.lastName}`;
  }, []);

  return <ErrorScreen statusCode={statusCode} message={message} reloadDocument />;
}
