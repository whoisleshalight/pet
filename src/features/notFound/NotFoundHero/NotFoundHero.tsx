import { ErrorScreen } from "../../../components/common/ErrorScreen/ErrorScreen";

export function NotFoundHero() {
  return <ErrorScreen statusCode={404} message="This page is missing, but my work isn’t." />;
}
