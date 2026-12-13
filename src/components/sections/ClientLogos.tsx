import TrustStrip from "@/components/sections/TrustStrip";
import { mainPage } from "@/lib/mainPages";
import type { CopyOf } from "@/lib/homeCopy";

// the same words as the homepage's client strip (CMS › Home)
const CLIENTS_COPY = (mainPage("home").sections as { key: string; copy?: CopyOf<"trustStrip"> }[] | undefined)?.find((x) => x.key === "trustStrip")?.copy;

/** The homepage's client logos, compact: right under the hero of every industry and service page. `noCountries` drops the countries pill (service pages). */
export default function ClientLogos({ noCountries, noTitle, marquee }: { noCountries?: boolean; noTitle?: boolean; marquee?: boolean } = {}) {
  return <TrustStrip copy={CLIENTS_COPY} compact noCountries={noCountries} noTitle={noTitle} marquee={marquee} />;
}
