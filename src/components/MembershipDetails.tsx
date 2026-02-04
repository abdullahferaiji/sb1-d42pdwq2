import { Calendar, User, Phone, Mail, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Member } from '../lib/supabase';

interface MembershipDetailsProps {
  member: Member;
  onRenewClick: () => void;
  onBackClick: () => void;
}

export default function MembershipDetails({ member, onRenewClick, onBackClick }: MembershipDetailsProps) {
  const isExpired = new Date(member.membership_end) < new Date();
  const isActive = member.status === 'active' && !isExpired;

  const daysRemaining = Math.ceil(
    (new Date(member.membership_end).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className={`p-6 ${isActive ? 'bg-green-50' : 'bg-red-50'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isActive ? (
                <CheckCircle className="w-8 h-8 text-green-600" />
              ) : (
                <XCircle className="w-8 h-8 text-red-600" />
              )}
              <div className="text-right">
                <h2 className="text-2xl font-bold text-gray-800">
                  {isActive ? 'عضوية نشطة' : 'عضوية منتهية'}
                </h2>
                {isActive && daysRemaining > 0 && (
                  <p className="text-sm text-gray-600">
                    متبقي {daysRemaining} يوم
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3 border-b pb-4">
            <User className="w-5 h-5 text-gray-500 mt-1" />
            <div className="flex-1 text-right">
              <p className="text-sm text-gray-500 mb-1">الاسم الكامل</p>
              <p className="text-lg font-semibold text-gray-800">{member.full_name}</p>
            </div>
          </div>

          {member.phone && (
            <div className="flex items-start gap-3 border-b pb-4">
              <Phone className="w-5 h-5 text-gray-500 mt-1" />
              <div className="flex-1 text-right">
                <p className="text-sm text-gray-500 mb-1">رقم الهاتف</p>
                <p className="text-lg font-semibold text-gray-800" dir="ltr">{member.phone}</p>
              </div>
            </div>
          )}

          {member.email && (
            <div className="flex items-start gap-3 border-b pb-4">
              <Mail className="w-5 h-5 text-gray-500 mt-1" />
              <div className="flex-1 text-right">
                <p className="text-sm text-gray-500 mb-1">البريد الإلكتروني</p>
                <p className="text-lg font-semibold text-gray-800">{member.email}</p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 border-b pb-4">
            <Calendar className="w-5 h-5 text-gray-500 mt-1" />
            <div className="flex-1 text-right">
              <p className="text-sm text-gray-500 mb-1">تاريخ بداية العضوية</p>
              <p className="text-lg font-semibold text-gray-800">{formatDate(member.membership_start)}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 border-b pb-4">
            <Clock className="w-5 h-5 text-gray-500 mt-1" />
            <div className="flex-1 text-right">
              <p className="text-sm text-gray-500 mb-1">تاريخ انتهاء العضوية</p>
              <p className="text-lg font-semibold text-gray-800">{formatDate(member.membership_end)}</p>
            </div>
          </div>
        </div>

        <div className="p-6 bg-gray-50 space-y-3">
          <button
            onClick={onRenewClick}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {isActive ? 'تجديد العضوية' : 'تجديد العضوية المنتهية'}
          </button>
          <button
            onClick={onBackClick}
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            رجوع
          </button>
        </div>
      </div>
    </div>
  );
}
