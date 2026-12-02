import type { TestimonialItem, ThemeMode } from '../../types';
import { defaultLogicTestimonials } from '../../services/contentStore';
import TestimonialsMarquee from '../common/TestimonialsMarquee';
import './testimonials-editorial.css';

interface TestimonialsEditorialSectionProps {
  theme: ThemeMode;
  testimonials?: TestimonialItem[];
}

export default function TestimonialsEditorialSection({
  theme,
  testimonials,
}: TestimonialsEditorialSectionProps) {
  const items =
    testimonials && testimonials.length > 0
      ? testimonials
      : defaultLogicTestimonials;

  if (!items || items.length === 0) return null;

  return (
    <section
      id="testimonials"
      className={`testimonials-speak ${
        theme === 'dark' ? 'testimonials-speak--dark' : ''
      }`}
      aria-label="Peer Testimonials"
    >
      <div className="testimonials-speak__inner">
        <h2 className="testimonials-speak__heading">Colleagues speak</h2>
        <TestimonialsMarquee testimonials={items} />
      </div>
    </section>
  );
}
