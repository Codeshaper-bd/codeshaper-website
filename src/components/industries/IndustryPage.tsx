import SiteShell from "@/components/system/SiteShell";
import DetailPage from "@/components/system/DetailPage";
import DetailSections from "@/components/cms/DetailSections";
import IndustryShowcase from "@/components/industries/IndustryShowcase";
import IndustryHero from "@/components/industries/IndustryHero";
import IndustryAI from "@/components/industries/IndustryAI";
import IndustryStoryPage from "@/components/industries/story/IndustryStoryPage";
import { INDUSTRY_STORY } from "@/lib/industryStory";
import { ALL_INDUSTRIES, slugFromHref, type IndustryLink } from "@/lib/navigation";
import { industryDetail, type Detail } from "@/lib/details";

export default function IndustryPage({ industry: ind, detail = industryDetail(slugFromHref(ind.href)) }: { industry: IndustryLink; detail?: Detail }) {
  // CMS › Industries › Page sections first; the built-in entry until the CMS has one
  const story = detail.page?.sections?.length ? detail.page : INDUSTRY_STORY[slugFromHref(ind.href)];
  if (story) return <IndustryStoryPage industry={ind} story={story} detail={detail} />;
  // an industry with its problems written out gets the full page; the rest stay simple until they have content
  if (detail.problemSolutions?.length) return <IndustryShowcase industry={ind} detail={detail} />;
  return (
    <SiteShell>
      <DetailPage
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Industries", href: "/industries" }, { label: ind.label }]}
        icon={ind.icon}
        eyebrow="Industries"
        title={detail.headline ?? ind.label}
        intro={ind.summary}
        hero={<IndustryHero slug={slugFromHref(ind.href)} name={ind.label} eyebrow="Industries" title={detail.headline ?? ind.label} intro={ind.summary} cover={detail.image} />}
        relatedTitle="Other industries"
        related={ALL_INDUSTRIES.filter((i) => i.href !== ind.href)
          .slice(0, 4)
          .map((i) => ({ title: i.label, description: i.desc, href: i.href, icon: i.icon }))}
      >
        <IndustryAI slug={slugFromHref(ind.href)} name={ind.label} />
        <DetailSections detail={detail} name={ind.label} />
      </DetailPage>
    </SiteShell>
  );
}
