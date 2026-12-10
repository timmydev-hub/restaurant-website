'use client';
import { useState } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function ContactPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/contact', form);
      toast({ title: 'Message sent!', description: "We'll get back to you soon." });
      setForm({ name: '', email: '', message: '' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">Contact Us</h1>
        <p className="text-gray-500 text-lg">Have a question? We'd love to hear from you.</p>
      </div>
      <div className="grid lg:grid-cols-2 gap-12">
        <div className="space-y-5">
          {[
            { icon: MapPin, title: 'Visit Us', text: '110 Ogui Road, Enugu state' },
            { icon: Phone, title: 'Call Us', text: '09163526165' },
            { icon: Mail, title: 'Email Us', text: 'foodix.karlexperience@gmail.com' },
            { icon: Clock, title: 'Hours', text: 'Mon–Fri 10am–10pm · Sat 9am–11pm · Sun 11am–9pm' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-4 bg-white rounded-2xl p-5 shadow-sm">
              <div className="w-12 h-12 bg-[#f3e3c1] text-[#6b3f1d] rounded-xl flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{title}</h3>
                <p className="text-gray-500 text-sm mt-1">{text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl p-8 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Send a Message</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            {[{ key: 'name', label: 'Name *', type: 'text' }, { key: 'email', label: 'Email *', type: 'email' }].map(({ key, label, type }) => (
              <div key={key}>
                <label className="text-sm font-medium text-gray-700">{label}</label>
                <input required type={type} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="mt-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300" />
              </div>
            ))}
            <div>
              <label className="text-sm font-medium text-gray-700">Message *</label>
              <textarea required rows={5} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                className="mt-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-[#6b3f1d] text-white py-3 rounded-xl font-semibold hover:bg-[#4f2d16] disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
