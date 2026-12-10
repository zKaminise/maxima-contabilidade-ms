import { WhatsappIcon } from '@/components/site/whatsapp-icon';

/**
 * Balão com a mensagem que o botão "Chamar no WhatsApp" envia. Ao abrir a página, aparece "digitando" e depois a
 * mensagem, como no próprio WhatsApp. Sem animação (movimento reduzido), a mensagem já aparece pronta.
 */
export function WhatsappPreview({ text, className = '' }: { text: string; className?: string }) {
  return (
    <figure className={`wa-preview ${className}`.trim()}>
      <figcaption className="flex items-center gap-1.5 text-sm font-medium text-muted">
        <WhatsappIcon size={14} className="text-whatsapp" />
        Mensagem que o botão envia
      </figcaption>
      <blockquote className="wa-preview-bubble">
        <span aria-hidden className="wa-preview-dots">
          <i />
          <i />
          <i />
        </span>
        <p className="wa-preview-text">{text}</p>
      </blockquote>
    </figure>
  );
}
