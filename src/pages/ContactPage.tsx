import { useState, FormEvent } from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { STORE_CONTACT } from '../utils/format';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Product Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not send message.' });
        return;
      }
      setFeedback({ type: 'success', text: data.message });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch {
      setFeedback({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16">
      <div className="max-w-[600px] pb-10 border-b border-[#E2DED6]">
        <p className="text-xs font-medium text-[#5C6167] tracking-[0.06em] mb-3">
          Contact Us
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-bold tracking-[-0.025em] text-[#17191C]">
          Questions about sizing, bulk orders, or delivery?
        </h1>
        <p className="mt-3 text-sm text-[#5C6167] leading-relaxed">
          Reach us via the form below, phone, email, or WhatsApp. Contact details shown
          below are placeholder business records ready to be swapped for your live details.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="flex gap-4">
            <Phone className="w-5 h-5 text-[#1A4B4B] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#17191C]">Phone</p>
              <p className="text-sm text-[#5C6167] mt-0.5">{STORE_CONTACT.phone}</p>
              <p className="text-xs text-[#787D84] mt-0.5">{STORE_CONTACT.hours}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <Mail className="w-5 h-5 text-[#1A4B4B] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#17191C]">Email</p>
              <p className="text-sm text-[#5C6167] mt-0.5">{STORE_CONTACT.email}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <MapPin className="w-5 h-5 text-[#1A4B4B] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#17191C]">Pickup &amp; Store Location</p>
              <p className="text-sm text-[#5C6167] mt-0.5 leading-relaxed">
                {STORE_CONTACT.location}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2DED6]">
            <a
              href={STORE_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-5 py-3 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-[#17191C] mb-2">
                Full Name *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C] min-h-[44px]"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-[#17191C] mb-2">
                Email Address *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C] min-h-[44px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="contact-phone" className="block text-xs font-medium text-[#17191C] mb-2">
                Phone Number (Optional)
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C] min-h-[44px]"
              />
            </div>
            <div>
              <label htmlFor="contact-subject" className="block text-xs font-medium text-[#17191C] mb-2">
                Subject
              </label>
              <select
                id="contact-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C] min-h-[44px]"
              >
                <option value="Product Enquiry">Product Enquiry</option>
                <option value="Order Delivery">Order Delivery</option>
                <option value="Bulk / Corporate Order">Bulk / Corporate Order</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-medium text-[#17191C] mb-2">
              Message *
            </label>
            <textarea
              id="contact-message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how we can help..."
              className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C]"
            />
          </div>

          {feedback && (
            <p
              role="status"
              className={`text-sm font-medium px-4 py-3 border ${
                feedback.type === 'success'
                  ? 'text-[#1A4B4B] bg-[#EBF1F0] border-[#C5DAD8]'
                  : 'text-[#8F3B32] bg-[#FBF2F1] border-[#E6C9C5]'
              }`}
            >
              {feedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="px-7 py-3.5 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636] transition-colors disabled:opacity-60 min-h-[46px]"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
