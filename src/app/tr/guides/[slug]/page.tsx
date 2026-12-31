import { localArticleRoute } from "@/components/site/LocalArticleView";

const route = localArticleRoute("tr", "guide");

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
