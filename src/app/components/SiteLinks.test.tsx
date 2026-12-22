import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SiteLinks } from './SiteLinks';

const ALL_LINKS = {
  github: 'https://github.com/exemplo',
  linkedin: 'https://www.linkedin.com/in/exemplo/',
  documentation: 'https://github.com/exemplo/repo#readme',
};

describe('SiteLinks', () => {
  it('abre as regras pelo painel interno (sem navegação)', () => {
    const onOpenRules = vi.fn();
    render(<SiteLinks onOpenRules={onOpenRules} links={ALL_LINKS} />);
    fireEvent.click(screen.getByRole('button', { name: 'Regras' }));
    expect(onOpenRules).toHaveBeenCalledOnce();
  });

  it('abre links externos em nova aba sem expor window.opener', () => {
    render(<SiteLinks onOpenRules={() => {}} links={ALL_LINKS} />);
    for (const [name, href] of [
      [/github/i, ALL_LINKS.github],
      [/linkedin/i, ALL_LINKS.linkedin],
      [/documentação/i, ALL_LINKS.documentation],
    ] as const) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('href', href);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('oculta links sem URL configurada', () => {
    render(<SiteLinks onOpenRules={() => {}} links={{ ...ALL_LINKS, documentation: null }} />);
    expect(screen.queryByRole('link', { name: /documentação/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /github/i })).toBeInTheDocument();
  });
});
