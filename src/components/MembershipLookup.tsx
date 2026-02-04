import { useState } from 'react';
import { Search } from 'lucide-react';
import { supabase, Member } from '../lib/supabase';

interface MembershipLookupProps {
  onMemberFound: (member: Member) => void;
}

export default function MembershipLookup({ onMemberFound }: MembershipLookupProps) {
  const [nationalId, setNationalId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nationalId.trim()) {
      setError('الرجاء إدخال رقم الهوية');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error: fetchError } = await supabase
        .from('members')
        .select('*')
        .eq('national_id', nationalId.trim())
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!data) {
        setError('لم يتم العثور على عضوية بهذا الرقم');
      } else {
        onMemberFound(data);
      }
    } catch (err) {
      console.error('Error fetching member:', err);
      setError('حدث خطأ أثناء البحث. الرجاء المحاولة مرة أخرى');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            نظام عضوية الجمعية
          </h1>
          <p className="text-gray-600">
            أدخل رقم الهوية للاستعلام عن عضويتك
          </p>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label htmlFor="nationalId" className="block text-right text-sm font-medium text-gray-700 mb-2">
              رقم الهوية الوطنية
            </label>
            <div className="relative">
              <input
                type="text"
                id="nationalId"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-right"
                placeholder="مثال: 1234567890"
                dir="rtl"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-right">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {loading ? 'جاري البحث...' : 'بحث'}
          </button>
        </form>
      </div>
    </div>
  );
}
