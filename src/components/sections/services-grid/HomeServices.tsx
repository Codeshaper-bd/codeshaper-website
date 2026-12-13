import { homeCopy, type CopyOf } from "@/lib/homeCopy";
import ServicesGrid from "./ServicesGrid";

/** The homepage "Our services" section: the reference bento with the CMS's words. */
export default function HomeServices({ copy }: { copy?: CopyOf<"servicesBento"> }) {
  return <ServicesGrid framed headingId="services-heading" exploreHref="/services" copy={homeCopy("servicesBento", copy)} />;
}
