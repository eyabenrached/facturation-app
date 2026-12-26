const MESSAGE = "Bonjour EURAFR TOURS, je souhaite obtenir des informations sur vos services et préparer mon prochain voyage en Tunisie.";

export default function WhatsAppFlottant({ numero }: { numero: string }) {
  const telephone = numero.replace(/\D/g, "");
  if (!/^\d{8,15}$/.test(telephone)) return null;

  return (
    <a
      className="pub-whatsapp"
      href={`https://wa.me/${telephone}?text=${encodeURIComponent(MESSAGE)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter EURAFR TOURS sur WhatsApp (nouvel onglet)"
      title="Discuter avec EURAFR TOURS sur WhatsApp"
    >
      <svg viewBox="0 0 32 32" width="30" height="30" fill="none" aria-hidden="true">
        <path d="M16 3.6a12 12 0 0 0-10.4 18l-1.5 5.9 6.1-1.6A12 12 0 1 0 16 3.6Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/>
        <path d="M12.4 10.2c-.4-.8-.8-.8-1.2-.8-.4 0-.9 0-1.3.4-.5.5-1.2 1.5-1.2 3s1.1 3.1 1.3 3.3c.2.2 2.4 3.8 5.9 5.1 2.9 1.1 3.5.8 4.2.7.7-.1 2.3-.9 2.6-1.8.3-.9.3-1.7.2-1.9-.1-.1-.4-.3-.9-.5l-2.7-1.3c-.4-.2-.7-.3-1 .2l-1.1 1.3c-.2.3-.5.3-.9.1s-1.7-.6-3.2-1.9c-1.2-1.1-2-2.3-2.2-2.7-.2-.4 0-.6.2-.8l.6-.7.4-.6c.1-.2.1-.4 0-.6l-.7-1.5Z" fill="currentColor"/>
      </svg>
      <span>WhatsApp</span>
    </a>
  );
}
