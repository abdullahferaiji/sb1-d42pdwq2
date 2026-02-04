import { useState, useEffect } from 'react';
import { supabase, RenewalRequest } from '../lib/supabase';
import { X, Download, CheckCircle, XCircle, Clock } from 'lucide-react';

interface AdminDashboardProps {
  onClose: () => void;
}

interface RenewalRequestWithMember extends RenewalRequest {
  member_name?: string;
}

export default function AdminDashboard({ onClose }: AdminDashboardProps) {
  const [requests, setRequests] = useState<RenewalRequestWithMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<RenewalRequestWithMember | null>(null);
  const [processingId, setProcessingId] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data, error: fetchError } = await supabase
        .from('renewal_requests')
        .select('*, members(full_name)')
        .order('request_date', { ascending: false });

      if (fetchError) throw fetchError;

      const transformedData = data?.map((req: any) => ({
        ...req,
        member_name: req.members?.full_name || 'غير معروف'
      })) || [];

      setRequests(transformedData);
    } catch (err) {
      console.error('Error fetching requests:', err);
      setError('حدث خطأ في تحميل الطلبات');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (request: RenewalRequestWithMember) => {
    setProcessingId(request.id);
    try {
      const { error: updateError } = await supabase
        .from('renewal_requests')
        .update({
          status: 'approved',
          processed_date: new Date().toISOString()
        })
        .eq('id', request.id);

      if (updateError) throw updateError;

      setRequests(requests.map(r =>
        r.id === request.id
          ? { ...r, status: 'approved', processed_date: new Date().toISOString() }
          : r
      ));
      setSelectedRequest(null);
    } catch (err) {
      console.error('Error approving request:', err);
      setError('حدث خطأ في الموافقة على الطلب');
    } finally {
      setProcessingId('');
    }
  };

  const handleReject = async (request: RenewalRequestWithMember) => {
    setProcessingId(request.id);
    try {
      const { error: updateError } = await supabase
        .from('renewal_requests')
        .update({
          status: 'rejected',
          processed_date: new Date().toISOString()
        })
        .eq('id', request.id);

      if (updateError) throw updateError;

      setRequests(requests.map(r =>
        r.id === request.id
          ? { ...r, status: 'rejected', processed_date: new Date().toISOString() }
          : r
      ));
      setSelectedRequest(null);
    } catch (err) {
      console.error('Error rejecting request:', err);
      setError('حدث خطأ في رفض الطلب');
    } finally {
      setProcessingId('');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm"><Clock className="w-4 h-4" /> قيد الانتظار</span>;
      case 'approved':
        return <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"><CheckCircle className="w-4 h-4" /> موافق عليه</span>;
      case 'rejected':
        return <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"><XCircle className="w-4 h-4" /> مرفوض</span>;
      default:
        return <span className="text-gray-600">غير معروف</span>;
    }
  };

  if (selectedRequest) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b flex items-center justify-between bg-gray-50">
            <button
              onClick={() => setSelectedRequest(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold text-gray-800">تفاصيل الطلب</h2>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">معلومات الطلب</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-right">
                  <p className="text-sm text-gray-600">الاسم</p>
                  <p className="font-semibold text-gray-800">{selectedRequest.member_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">رقم الهوية</p>
                  <p className="font-semibold text-gray-800" dir="ltr">{selectedRequest.national_id}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">تاريخ الطلب</p>
                  <p className="font-semibold text-gray-800">{formatDate(selectedRequest.request_date)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">الحالة</p>
                  <div className="mt-1">{getStatusBadge(selectedRequest.status)}</div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">الإيصال</h3>
              <div className="border rounded-lg p-4 bg-gray-50">
                {selectedRequest.receipt_url.endsWith('.pdf') ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-4">ملف PDF</p>
                    <a
                      href={selectedRequest.receipt_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                    >
                      <Download className="w-5 h-5" />
                      فتح الملف
                    </a>
                  </div>
                ) : (
                  <img
                    src={selectedRequest.receipt_url}
                    alt="Receipt"
                    className="w-full rounded-lg"
                  />
                )}
              </div>
            </div>

            {selectedRequest.status === 'pending' && (
              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => handleReject(selectedRequest)}
                  disabled={processingId === selectedRequest.id}
                  className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  {processingId === selectedRequest.id ? 'جاري...' : 'رفض'}
                </button>
                <button
                  onClick={() => handleApprove(selectedRequest)}
                  disabled={processingId === selectedRequest.id}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  {processingId === selectedRequest.id ? 'جاري...' : 'موافقة'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex items-center justify-between bg-gray-50 sticky top-0">
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
          <h2 className="text-2xl font-bold text-gray-800">لوحة إدارة طلبات التجديد</h2>
        </div>

        <div className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-right mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-600">جاري تحميل الطلبات...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">لا توجد طلبات تجديد</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">الاسم</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">رقم الهوية</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">تاريخ الطلب</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">الحالة</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700">الإجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-right">{request.member_name}</td>
                      <td className="px-4 py-3 text-right" dir="ltr">{request.national_id}</td>
                      <td className="px-4 py-3 text-right text-sm">{formatDate(request.request_date)}</td>
                      <td className="px-4 py-3 text-right">{getStatusBadge(request.status)}</td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setSelectedRequest(request)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition-colors"
                        >
                          عرض
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
