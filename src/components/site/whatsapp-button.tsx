import { MessageCircle } from 'lucide-react';

/** Botão principal do site: abre o WhatsApp com a mensagem já escrita. */
export function WhatsappButton({
  href,
  label = 'Falar com um contador agora',
  className = '',
  size = 'lg',
}: {
  href: string;
  label?: string;
  className?: string;
  size?: 'md' | 'lg';
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn btn-primary ${size === 'lg' ? 'btn-lg' : ''} ${className}`.trim()}
    >
      <MessageCircle aria-hidden size={size === 'lg' ? 20 : 18} />
      {label}
      <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
    </a>
  );
}
