import { MDXRemote } from "next-mdx-remote/rsc";
import rehypePrettyCode from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import MdxImage from "@/components/knowledge/MdxImage";
import MermaidDiagram from "@/components/knowledge/MermaidDiagram";
import PipelineTimeline from "@/components/course/microarch/PipelineTimeline";
import TagePredictor from "@/components/course/microarch/TagePredictor";
import FusionDemo from "@/components/course/microarch/FusionDemo";
import RenameDemo from "@/components/course/microarch/RenameDemo";
import SchedulerQueue from "@/components/course/microarch/SchedulerQueue";
import BypassNetwork from "@/components/course/microarch/BypassNetwork";
import RobBlocking from "@/components/course/microarch/RobBlocking";
import SpectreChain from "@/components/course/microarch/SpectreChain";
import TopDownQuadrants from "@/components/course/microarch/TopDownQuadrants";

type Props = {
  source: string;
  format?: "md" | "mdx";
};

export default function ProjectMdx({ source, format }: Props) {
  return (
    <MDXRemote
      source={source}
      components={{
        img: MdxImage,
        MermaidDiagram,
        PipelineTimeline,
        TagePredictor,
        FusionDemo,
        RenameDemo,
        SchedulerQueue,
        BypassNetwork,
        RobBlocking,
        SpectreChain,
        TopDownQuadrants,
      }}
      options={{
        mdxOptions: {
          format: format ?? "mdx",
          rehypePlugins: [
            rehypeSlug,
            [
              rehypePrettyCode,
              {
                theme: {
                  dark: "github-dark",
                  light: "github-light",
                },
                keepBackground: false,
              },
            ],
          ],
          remarkPlugins: [remarkGfm],
        },
      }}
    />
  );
}
