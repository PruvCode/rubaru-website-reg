import { mountMedia } from './media-gallery';
import { loadPublishedMedia } from './published-media';
export async function mountFeatured(home: HTMLElement) {
  const template = document.getElementById('featured-media-template') as HTMLTemplateElement | null;
  if (!template) return;
  const fragment = template.content.cloneNode(true) as DocumentFragment,
    section = fragment.querySelector('section')!,
    gallery = section.querySelector<HTMLElement>('[data-media-gallery]')!;
  gallery.setAttribute('data-featured', '');
  if (!(await loadPublishedMedia(gallery))) return;
  mountMedia(gallery);
  const attach = () => home.querySelector('.rb-footer')?.before(section);
  attach();
  home.addEventListener('rubaru:resize', attach);
  // A breakpoint rebuild replaces the viewport without emitting resize. Observe only shell replacement.
  new MutationObserver(attach).observe(home, { childList: true });
}
