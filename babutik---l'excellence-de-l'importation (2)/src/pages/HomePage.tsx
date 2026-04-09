import HeroSection from '../components/sections/HeroSection';
import PartnersSection from '../components/sections/PartnersSection';
import ShowroomSection from '../components/sections/ShowroomSection';
import PromoSection from '../components/sections/PromoSection';
import WorkflowSection from '../components/sections/WorkflowSection';
import CTASection from '../components/sections/CTASection';

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <PartnersSection />
      <ShowroomSection />
      <WorkflowSection />
      <PromoSection />
      <CTASection />
    </div>
  );
}
