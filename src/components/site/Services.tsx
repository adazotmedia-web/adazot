import { Container, SectionHeader } from "@/components/ui/Section";
import type { LabelsContent, ServicesContent } from "@/lib/content/types";
import { ServicePanels } from "./ServicePanels";

export function Services({ services, labels }: { services: ServicesContent; labels: LabelsContent }) {
  return (
    <section id="services" aria-labelledby="services-heading" className="relative py-24 sm:py-32">
      <Container>
        <SectionHeader id="services-heading" index="02" eyebrow={services.eyebrow} heading={services.heading} body={services.body} />
        <ServicePanels items={services.items} linkLabel={labels.serviceLink} />
      </Container>
    </section>
  );
}
