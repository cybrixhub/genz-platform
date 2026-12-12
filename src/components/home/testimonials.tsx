import type { Testimonial } from "@/types";
import { Section, SectionHeading } from "@/components/ui/section";
import { TestimonialCard } from "@/components/cards/testimonial-card";
import { Rail } from "@/components/ui/rail";

const tilts = [-1.5, 1, -0.5];

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <Section labelledBy="testimonials-title">
      <SectionHeading id="testimonials-title" title="What askers say" />
      <Rail
        items={testimonials}
        getKey={(t) => t.id}
        grid="sm:grid-cols-2 sm:gap-8 lg:grid-cols-3"
        className="pt-3"
        render={(testimonial, index) => <TestimonialCard testimonial={testimonial} tilt={tilts[index % tilts.length]} />}
      />
    </Section>
  );
}
