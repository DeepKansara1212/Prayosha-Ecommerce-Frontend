import type { FC } from "react";
import type { BlogSection } from "@/types";

interface ArticleSectionsProps {
  sections: BlogSection[];
  idPrefix?: string;
}

const ArticleSections: FC<ArticleSectionsProps> = ({
  sections,
  idPrefix = "article-section",
}) => (
  <>
    {sections.map((section, index) => {
      const id = `${idPrefix}-${index}`;

      if (!section.type && (section.title || section.description)) {
        return (
          <div key={index} id={id} className="space-y-3">
            {section.title && (
              <h2 className="font-display font-light text-[1.6rem] text-deep mt-10 mb-1">
                {section.title}
              </h2>
            )}
            {section.description && (
              <p className="font-body font-extralight text-[0.88rem] leading-[2] text-bark">
                {section.description}
              </p>
            )}
          </div>
        );
      }

      if (section.type === "image" && section.image) {
        return (
          <figure key={index} id={id} className="mx-auto w-full max-w-sm">
            <div className="aspect-square overflow-hidden">
              <img
                src={section.image}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>
          </figure>
        );
      }

      if (section.type === "paragraph") {
        return (
          <p
            key={index}
            id={id}
            className="font-body font-extralight text-[0.88rem] leading-[2] text-bark"
          >
            {section.text ?? section.description}
          </p>
        );
      }

      if (section.type === "heading") {
        return (
          <h2
            key={index}
            id={id}
            className="font-display font-light text-[1.6rem] text-deep mt-10 mb-1"
          >
            {section.text}
          </h2>
        );
      }

      if (section.type === "subheading") {
        return (
          <h3
            key={index}
            id={id}
            className="font-body text-xs uppercase tracking-[0.05em] mt-7 mb-1"
            style={{ color: "#C49A3C" }}
          >
            {section.text}
          </h3>
        );
      }

      if (section.type === "quote") {
        return (
          <blockquote
            key={index}
            id={id}
            className="my-8 pl-6"
            style={{ borderLeft: "2px solid #7B5EA7" }}
          >
            <p
              className="font-display font-light text-[1.18rem] leading-[1.75] italic"
              style={{ color: "#7B5EA7" }}
            >
              {section.text}
            </p>
          </blockquote>
        );
      }

      if (section.type === "list" && section.items) {
        return (
          <ul key={index} id={id} className="space-y-2 pl-1">
            {section.items.map((item, itemIndex) => (
              <li key={itemIndex} className="flex items-start gap-3">
                <span
                  className="flex-none mt-[0.35rem] text-xs"
                  style={{ color: "#C49A3C" }}
                >
                  ✦
                </span>
                <span className="font-body font-extralight text-[0.85rem] leading-[1.9] text-bark">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        );
      }

      return null;
    })}
  </>
);

export default ArticleSections;
