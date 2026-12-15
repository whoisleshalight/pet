import { Hero } from "./sections/Hero/index";
import { FeaturedProject } from "./sections/FeaturedProject/index";
import { Services } from "./sections/Services/index";
import { Partners } from "./sections/Partners/index";
import { Process } from "./sections/Process/index";
import { Contact } from "./sections/Contact/index";

export function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProject />
      {/* <Services /> */}
      {/* <Process /> */}
      <Partners />
      <Contact />
    </>
  );
}
