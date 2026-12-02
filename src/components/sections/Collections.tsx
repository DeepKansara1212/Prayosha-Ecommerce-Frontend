import { type FC } from "react";
import { useNavigate } from "react-router-dom";
import {
  useCategoryShowcase,
  type CategoryShowcase,
} from "@/hooks/useProducts";
import SectionTitle from "@/components/ui/SectionTitle";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { cn } from "@/lib/utils";

interface CrystalCardProps {
  showcase: CategoryShowcase;
  onNavigate: (slug: string) => void;
}

const CrystalCardItem: FC<CrystalCardProps> = ({ showcase, onNavigate }) => {
  const hasImage = !!showcase.image;

  return (
    <article
      className="crystal-card group cursor-pointer overflow-hidden rounded-sm border border-deep/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
      aria-label={showcase.name}
      onClick={() => onNavigate(showcase.slug)}
    >
      <div
        className={cn(
          !hasImage && showcase.bgClass,
          "relative w-full aspect-[4/3] flex items-center justify-center overflow-hidden text-[clamp(3rem,6vw,5rem)]",
        )}
        aria-hidden="true"
      >
        {hasImage ? (
          <img
            src={showcase.image}
            alt=""
            className="h-full w-full object-cover transition-transform duration-[600ms] group-hover:scale-105"
          />
        ) : (
          showcase.emoji
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(showcase.slug);
          }}
          className="absolute right-3 top-3 flex h-8 w-8 translate-y-1 items-center justify-center bg-cream text-deep text-lg font-light leading-none opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
          aria-label={`Shop ${showcase.name}`}
        >
          +
        </button>
      </div>

      <div className="flex min-h-[82px] flex-col justify-center bg-cream px-4 py-3">
        <h3 className="line-clamp-2 font-display text-[clamp(1rem,2vw,1.25rem)] font-light leading-tight text-deep">
          {showcase.name}
        </h3>
        <p className="mt-1 font-body text-xs text-deep/60">Shop the collection</p>
      </div>
    </article>
  );
};

const SkeletonCard: FC = () => (
  <div className="overflow-hidden rounded-sm border border-deep/10 bg-white">
    <div className="skeleton-pulse aspect-[4/3] w-full" />
    <div className="flex min-h-[82px] flex-col justify-center gap-2 bg-cream px-4 py-3">
      <div className="skeleton-pulse h-4 w-3/4 rounded" />
      <div className="skeleton-pulse h-3 w-1/2 rounded" />
    </div>
  </div>
);

const Collections: FC = () => {
  const navigate = useNavigate();
  const headerRef = useScrollReveal<HTMLDivElement>();
  const gridRef = useScrollReveal<HTMLDivElement>();

  const { showcase, isLoading } = useCategoryShowcase();

  return (
    <section
      id="collections"
      className="section-p bg-cream"
      aria-labelledby="collections-title"
    >
      {/* Header */}
      <div
        ref={headerRef}
        className="reveal flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-8"
      >
        <div>
          <SectionTitle id="collections-title" className="text-deep">
            Our <em className="not-italic text-amethyst">Collection</em>
          </SectionTitle>
        </div>
      </div>

      {/* Grid */}
      <div
        ref={gridRef}
        className="reveal grid gap-4
          grid-cols-2
          sm:grid-cols-3
          md:grid-cols-4
          lg:grid-cols-6
        "
      >
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : showcase
              .slice(0, 6)
              .map((item) => (
                <CrystalCardItem
                  key={item.slug}
                  showcase={item}
                  onNavigate={(slug) =>
                    navigate(`/collection?category=${encodeURIComponent(slug)}`)
                  }
                />
              ))}
      </div>
    </section>
  );
};

export default Collections;
