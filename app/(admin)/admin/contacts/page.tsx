'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { Contact, ContactResponse } from '@/types/api';
import { Eye, Trash2, Search, Send, MessageSquare, CheckCircle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AdminContactsPage() {
  const { toast } = useToast();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewing, setViewing] = useState<Contact | null>(null);
  const [responseText, setResponseText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api.get<Contact[]>('/contact').then(setContacts).finally(() => setLoading(false));
  }, []);

  function refresh() {
    api.get<Contact[]>('/contact').then(setContacts);
  }

  async function handleSendResponse() {
    if (!viewing || !responseText.trim()) {
      toast({ title: 'Please write a response', variant: 'destructive' });
      return;
    }
    setSending(true);
    try {
      const updated = await api.patch<Contact>(`/contact/${viewing.id}`, {
        responseMessage: responseText.trim(),
        adminName: 'Admin',
      });
      setContacts(prev => prev.map(c => c.id === viewing.id ? updated : c));
      setViewing(updated);
      setResponseText('');
      toast({ title: 'Response sent', description: 'The customer has been emailed.' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setSending(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this contact message?')) return;
    try {
      await api.delete(`/contact/${id}`);
      toast({ title: 'Deleted' });
      setContacts(prev => prev.filter(c => c.id !== id));
      if (viewing?.id === id) setViewing(null);
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  }

  const filtered = contacts.filter(c =>
    !search ||
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Contacts</h1>
      <div className="bg-white rounded-2xl p-5 shadow-sm mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {filtered.map((contact, idx) => (
            <div
              key={contact.id}
              className={`flex items-center justify-between p-5 ${idx < filtered.length - 1 ? 'border-b border-gray-100' : ''}`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3">
                  <p className="font-semibold text-gray-900">{contact.name}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${contact.status === 'RESOLVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {contact.status === 'RESOLVED' ? 'Resolved' : 'Unresolved'}
                  </span>
                  {contact.responses && contact.responses.length > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" /> {contact.responses.length} response{contact.responses.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">{contact.email} · {new Date(contact.createdAt).toLocaleDateString()}</p>
                <p className="text-sm text-gray-600 mt-1 line-clamp-1">{contact.message}</p>
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => setViewing(contact)}
                  className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  title="View & Respond"
                >
                  <Eye className="w-4 h-4 text-gray-600" />
                </button>
                <button
                  onClick={() => handleDelete(contact.id)}
                  className="p-2 border border-red-100 text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-gray-400 py-12">No contacts found</p>
          )}
        </div>
      )}

      <Dialog open={!!viewing} onOpenChange={v => !v && (setViewing(null), setResponseText(''))}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Contact from {viewing?.name}</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{viewing.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium">{new Date(viewing.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Message</p>
                <div className="bg-gray-50 p-3 rounded-xl text-sm mt-1">{viewing.message}</div>
              </div>

              {viewing.responses && viewing.responses.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Previous Responses</p>
                  <div className="space-y-2">
                    {viewing.responses.map((r: ContactResponse) => (
                      <div key={r.id} className="bg-green-50 border border-green-100 p-3 rounded-xl">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-green-700">{r.adminName}</span>
                          <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-gray-700">{r.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t pt-4">
                <label className="text-sm font-medium text-gray-700">
                  {viewing.status === 'RESOLVED' ? 'Send Another Response' : 'Write a Response'}
                </label>
                <textarea
                  value={responseText}
                  onChange={e => setResponseText(e.target.value)}
                  rows={4}
                  placeholder="Type your response to the customer..."
                  className="mt-2 w-full p-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none"
                />
                <button
                  onClick={handleSendResponse}
                  disabled={sending || !responseText.trim()}
                  className="w-full mt-3 bg-orange-500 text-white py-2.5 rounded-xl font-medium hover:bg-orange-600 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {sending ? 'Sending...' : 'Send Response & Resolve'}
                </button>
                {viewing.status === 'RESOLVED' && (
                  <p className="text-xs text-green-600 mt-2 flex items-center gap-1 justify-center">
                    <CheckCircle className="w-3.5 h-3.5" /> This inquiry is already marked as resolved
                  </p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
