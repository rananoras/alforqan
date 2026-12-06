import React, { useState } from 'react';
import {
  RedeemOpportunity,
  RedeemRequest,
} from '../../types';
import {
  Gift,
  Coins,
  Calendar,
  Clock,
  CheckCircle2,
  History,
  AlertCircle,
  X,
} from 'lucide-react';

interface LedgerRow {
  id: string;
  type: 'add' | 'deduct';
  points: number;
  reason: string;
  createdAt: string;
}

interface WalletRedeemPanelProps {
  personType: 'teacher' | 'student';
  personId: string;
  personNumber: string;
  personName: string;
  currentBalance: number;
  opportunities: RedeemOpportunity[];
  redeemHistory: RedeemRequest[];
  ledgerRows: LedgerRow[];
  onRedeem: (
    opp: RedeemOpportunity,
    personType: 'teacher' | 'student',
    personId: string,
    personNumber: string,
    personName: string
  ) => Promise<any>;
}

export const WalletRedeemPanel: React.FC<WalletRedeemPanelProps> = ({
  personType,
  personId,
  personNumber,
  personName,
  currentBalance,
  opportunities,
  redeemHistory,
  ledgerRows,
  onRedeem,
}) => {
  const [subTab, setSubTab] = useState<'opportunities' | 'history'>('opportunities');
  const [confirmOpp, setConfirmOpp] = useState<RedeemOpportunity | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  const eligibleOpps = opportunities.filter(
    (o) =>
      o.isActive &&
      (o.targetAudience === 'all' ||
        (personType === 'student' && o.targetAudience === 'students') ||
        (personType === 'teacher' && o.targetAudience === 'teachers'))
  );

  const myRedemptions = redeemHistory.filter(
    (r) => r.personType === personType && r.personId === personId
  );

  const handleConfirmRedeem = async () => {
    if (!confirmOpp) return;
    try {
      setSubmitting(true);
      await onRedeem(confirmOpp, personType, personId, personNumber, personName);
      setNotice(`تم تأكيد صرف ${confirmOpp.pointsCost} نقطة لفرصة "${confirmOpp.title}" بنجاح`);
      setConfirmOpp(null);
      setTimeout(() => setNotice(''), 4000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Balance Banner (الرصيد الحالي) */}
      <div className="bg-gradient-to-l from-amber-500 via-amber-400 to-yellow-500 rounded-2xl p-5 sm:p-6 text-emerald-950 shadow-md border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-bold text-emerald-900/80 block">
            الرصيد الحالي المتاح للصرف
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-bold font-mono tabular-nums">
              {currentBalance}
            </span>
            <span className="text-sm font-bold">نقطة</span>
          </div>
          <p className="text-[11px] text-emerald-950/80">
            {personName} · الرقم التعريفي: <span className="font-mono font-bold">{personNumber}</span>
          </p>
        </div>

        <div className="inline-flex bg-white/75 p-1 rounded-xl text-xs font-bold self-start sm:self-center">
          <button
            type="button"
            onClick={() => setSubTab('opportunities')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'opportunities'
                ? 'bg-emerald-900 text-white'
                : 'text-emerald-950 hover:bg-white'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>فرص الصرف المتاحة ({eligibleOpps.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('history')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'history'
                ? 'bg-emerald-900 text-white'
                : 'text-emerald-950 hover:bg-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>سجل الرصيد ({ledgerRows.length + myRedemptions.length})</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {subTab === 'opportunities' ? (
        eligibleOpps.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            لا توجد فرص صرف متاحة حالياً. ترقبوا الفعاليات والهدايا القادمة من إدارة الجامع.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {eligibleOpps.map((opp) => {
              const canAfford = currentBalance >= opp.pointsCost;
              const alreadyRedeemed = myRedemptions.some((r) => r.opportunityId === opp.id);

              return (
                <div
                  key={opp.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-slate-900 font-quran">
                        {opp.title}
                      </h4>
                      <span className="px-2.5 py-1 bg-amber-100 text-amber-900 rounded-lg font-mono font-bold text-xs whitespace-nowrap shrink-0 tabular-nums">
                        {opp.pointsCost} نقطة
                      </span>
                    </div>
                    {opp.description && (
                      <p className="text-xs text-slate-600 leading-relaxed">{opp.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                      <span className="flex items-center gap-1 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                        {opp.eventDate}
                      </span>
                      {opp.eventTime && (
                        <span className="flex items-center gap-1 font-mono">
                          <Clock className="w-3.5 h-3.5 text-emerald-700" />
                          {opp.eventTime}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {alreadyRedeemed ? (
                      <span className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>تم التسجيل والصرف مسبقاً</span>
                      </span>
                    ) : !canAfford ? (
                      <span className="text-[11px] text-rose-700 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>ينقصك {opp.pointsCost - currentBalance} نقطة</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-emerald-700 font-medium">
                        رصيدك كافٍ للصرف
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={!canAfford || alreadyRedeemed}
                      onClick={() => setConfirmOpp(opp)}
                      className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs rounded-xl transition-colors whitespace-nowrap"
                    >
                      {alreadyRedeemed ? 'تم الصرف' : 'صرف الرصيد'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
          <h4 className="font-bold text-xs sm:text-sm text-slate-800">
            سجل الحركات والرصيد
          </h4>
          {ledgerRows.length === 0 && myRedemptions.length === 0 ? (
            <p className="text-center py-6 text-slate-400 text-xs">لا توجد حركات رصيد مسجلة بعد.</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {ledgerRows.map((row) => (
                <div
                  key={row.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-800 block">{row.reason}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(row.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg font-mono font-bold tabular-nums whitespace-nowrap ${
                      row.type === 'add'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {row.type === 'add' ? `+${row.points}` : `-${row.points}`} نقطة
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmOpp && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmOpp(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-600" />
                <span>تأكيد عملية الصرف</span>
              </h4>
              <button onClick={() => setConfirmOpp(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              هل ترغب في صرف <strong>{confirmOpp.pointsCost} نقطة</strong> مقابل{' '}
              <strong>«{confirmOpp.title}»</strong>؟ سيتم خصم النقاط من رصيدك فوراً.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpp(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
              >
                تراجع
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmRedeem}
                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
              >
                {submitting ? 'جاري التأكيد...' : 'نعم، تأكيد الصرف'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
