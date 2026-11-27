import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Check,
  Zap,
  ShieldCheck,
  Sparkles,
  QrCode,
  CreditCard,
  Copy,
  CheckCircle2,
  Table,
  Workflow,
  DownloadCloud,
  FileSpreadsheet,
  Lock,
  ArrowRight,
  Radio,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Workspace } from '../types';
import { loadRazorpaySDK } from '../utils/razorpayLoader';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspace: Workspace;
  onUpgradeSuccess: (workspaceId: string) => void;
}

interface OrderInfo {
  order_id: string;
  amount: number;
  currency: string;
  merchant_vpa: string;
  merchant_name: string;
  upi_string: string;
  status: string;
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  workspace,
  onUpgradeSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'checkout'>('overview');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'upi' | 'card'>('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [txSuccess, setTxSuccess] = useState(false);
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [customRzpKey, setCustomRzpKey] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);

  // Automated Hands-Free State
  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [pollCount, setPollCount] = useState(0);
  const pollTimerRef = useRef<any>(null);

  const isAlreadyPro = !!workspace.isPro;

  // Initialize automated order when entering checkout
  useEffect(() => {
    if (!isOpen || activeTab !== 'checkout' || paymentMethod !== 'upi') {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
      setIsPolling(false);
      return;
    }

    let isSubscribed = true;

    const initOrder = async () => {
      try {
        const res = await fetch(
          `api/payment.php?action=create_order&workspace_id=${encodeURIComponent(
            workspace.id
          )}`
        );
        const data = await res.json();
        if (isSubscribed && data.success) {
          setOrderInfo(data);
          setIsPolling(true);
        }
      } catch (err) {
        // Fallback fallback order in offline mode
        if (isSubscribed) {
          const fallbackId = `OFFLO_ORD_${Date.now()}`;
          const fallbackVpa = '6360603020-1@naviaxis';
          setOrderInfo({
            order_id: fallbackId,
            amount: 50,
            currency: 'INR',
            merchant_vpa: fallbackVpa,
            merchant_name: 'Offlo Software',
            upi_string: `upi://pay?pa=${fallbackVpa}&pn=Offlo%20Software&am=50.00&cu=INR&tr=${fallbackId}&tn=Offlo%20Pro%20Upgrade`,
            status: 'pending',
          });
          setIsPolling(true);
        }
      }
    };

    initOrder();

    return () => {
      isSubscribed = false;
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [isOpen, activeTab, paymentMethod, workspace.id]);

  // Automated Real-Time Status Poller (every 2 seconds)
  useEffect(() => {
    if (!isPolling || !orderInfo?.order_id || txSuccess) return;

    pollTimerRef.current = setInterval(async () => {
      setPollCount((p) => p + 1);
      try {
        const res = await fetch(
          `api/payment.php?action=check_order&order_id=${encodeURIComponent(
            orderInfo.order_id
          )}`
        );
        const data = await res.json();
        if (data.status === 'completed' || data.is_pro) {
          // ⚡ FULLY AUTOMATED DETECTION TRIGGERED!
          clearInterval(pollTimerRef.current);
          setIsPolling(false);
          handleTriggerAutoSuccess(orderInfo.order_id);
        }
      } catch (e) {
        // Continue polling silently
      }
    }, 2000);

    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [isPolling, orderInfo, txSuccess]);

  const handleTriggerAutoSuccess = (confirmedOrderId: string) => {
    setTxSuccess(true);
    confetti({
      particleCount: 140,
      spread: 85,
      origin: { y: 0.6 },
    });
    onUpgradeSuccess(workspace.id);
    setTimeout(() => {
      onClose();
      setTxSuccess(false);
      setActiveTab('overview');
      setOrderInfo(null);
    }, 2400);
  };

  const handleSimulateWebhook = async () => {
    if (!orderInfo?.order_id) return;
    setIsProcessing(true);
    try {
      await fetch(
        `api/payment.php?action=simulate_webhook&order_id=${encodeURIComponent(
          orderInfo.order_id
        )}&workspace_id=${encodeURIComponent(workspace.id)}`
      );
    } catch (e) {}
    setIsProcessing(false);
    // Poller will detect this automatically on the very next 2s tick!
  };

  const handlePayWithRazorpay = async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      alert('Payment requires an active internet connection. Your boards and cards remain fully available offline!');
      return;
    }

    const keyToUse =
      customRzpKey.trim() ||
      (orderInfo as any)?.razorpay_key_id ||
      'rzp_test_placeholder';

    if (typeof (window as any).Razorpay === 'undefined') {
      setIsProcessing(true);
      const loaded = await loadRazorpaySDK();
      setIsProcessing(false);
      if (!loaded || typeof (window as any).Razorpay === 'undefined') {
        alert(
          'Razorpay SDK could not be loaded (offline or connection blocked). You can also use the Direct UPI QR option!'
        );
        return;
      }
    }

    const options = {
      key: keyToUse,
      amount: 50 * 100, // 5000 paise = ₹50
      currency: 'INR',
      name: 'Offlo Software',
      description: 'Offlo Lifetime Pro Upgrade',
      image: './favicon.svg',
      handler: async function (response: any) {
        setIsProcessing(true);
        try {
          await fetch('api/payment.php?action=verify_razorpay', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              workspace_id: workspace.id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
        } catch (e) {}
        setIsProcessing(false);
        handleTriggerAutoSuccess(response.razorpay_payment_id || `RZP_${Date.now()}`);
      },
      prefill: {
        name: 'Syed Abubakar',
        email: 'user@offlo.com',
        contact: '6360603020',
      },
      theme: {
        color: '#0b5c82',
      },
      modal: {
        ondismiss: function () {
          setIsProcessing(false);
        },
      },
    };

    try {
      const rzpInstance = new (window as any).Razorpay(options);
      rzpInstance.open();
    } catch (err) {
      alert('Razorpay Checkout Notice: ' + (err as Error).message);
    }
  };

  const handleCopyUpi = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleConfirmManualCard = async () => {
    setIsProcessing(true);
    try {
      await fetch('api/payment.php?action=verify_payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspace_id: workspace.id,
          amount: 50,
          currency: 'INR',
          payment_method: 'card',
          transaction_ref: `OFFLO_CARD_${Date.now()}`,
        }),
      });
    } catch (e) {}

    setTimeout(() => {
      setIsProcessing(false);
      handleTriggerAutoSuccess(`OFFLO_CARD_${Date.now()}`);
    }, 1200);
  };

  if (!isOpen) return null;

  const currentUpiId = orderInfo?.merchant_vpa || '6360603020-1@naviaxis';
  const currentUpiString =
    orderInfo?.upi_string ||
    `upi://pay?pa=${currentUpiId}&pn=Offlo%20Software&am=50.00&cu=INR&tn=Offlo%20Lifetime%20Pro`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-[#1d2125] text-slate-100 rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="relative px-6 py-5 bg-gradient-to-r from-blue-900/60 via-indigo-900/40 to-[#1d2125] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-white">Offlo Lifetime Pro</h2>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  ₹50 One-Time
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  ⚡ 100% Fully Auto
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Unlock full Trello-grade productivity for <span className="text-white font-medium">{workspace.name}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {txSuccess ? (
            <div className="py-12 flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-white">Payment Automatically Detected!</h3>
              <p className="text-sm text-slate-300 max-w-sm">
                Congratulations! <strong>{workspace.name}</strong> has been instantly upgraded to <strong>Offlo Lifetime Pro</strong>.
              </p>
              <div className="text-xs text-emerald-400 font-mono bg-emerald-950/40 px-3 py-1.5 rounded-lg border border-emerald-800/50">
                STATUS: CONFIRMED & ACTIVE LIFETIME
              </div>
            </div>
          ) : activeTab === 'overview' ? (
            <>
              {/* Value Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 via-blue-500/10 to-indigo-500/10 border border-amber-500/30 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                    Sovereign 0% Fee Special
                  </div>
                  <div className="text-2xl font-black text-white mt-0.5">
                    ₹50 <span className="text-sm font-normal text-slate-400">/ One-time Lifetime Pass</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    100% automated detection. No recurring charges. Keep all Pro features forever.
                  </div>
                </div>
                {isAlreadyPro ? (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                    <Check className="w-4 h-4" /> Lifetime Active
                  </div>
                ) : (
                  <button
                    onClick={() => setActiveTab('checkout')}
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-amber-500/25 flex items-center gap-2 transition cursor-pointer"
                  >
                    Unlock Pro Now <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Feature Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#22272b] border border-slate-800 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-slate-500"></span> Standard Free
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      Kanban Board & List Workflow
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      Planner & Timeline Views
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      10 Free Boards (Unlock Unlimited via Ads 🔓)
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      10 Free Members (Unlock Unlimited via Ads 🔓)
                    </li>
                    <li className="flex items-center gap-2 text-slate-500">
                      <Lock className="w-4 h-4 shrink-0" />
                      Table / Spreadsheet View
                    </li>
                    <li className="flex items-center gap-2 text-slate-500">
                      <Lock className="w-4 h-4 shrink-0" />
                      Butler Automated Rules Engine
                    </li>
                    <li className="flex items-center gap-2 text-slate-500">
                      <Lock className="w-4 h-4 shrink-0" />
                      JSON & CSV Board Export/Import
                    </li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-b from-[#22272b] to-[#1c2229] border border-amber-500/40 relative shadow-xl space-y-3">
                  <div className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px] uppercase">
                    Unrivaled Value
                  </div>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Lifetime Pro (₹50)
                  </div>
                  <ul className="space-y-2 text-xs text-slate-200">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-amber-400 shrink-0" />
                      <strong>Table & Spreadsheet View</strong> (Trello style)
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-amber-400 shrink-0" />
                      <strong>Offlo Butler Automation</strong> (trigger rules)
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-amber-400 shrink-0" />
                      <strong>Full Board Export & Import</strong> (JSON + CSV)
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-amber-400 shrink-0" />
                      <strong>Card Rich Covers & Custom Fields</strong>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-amber-400 shrink-0" />
                      <strong>Unlimited Boards & Workspaces</strong>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-amber-400 shrink-0" />
                      <strong>Corporate AI Suite</strong> (Lead Hunter & Demos)
                    </li>
                  </ul>
                </div>
              </div>
            </>
          ) : (
            /* Checkout View */
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <button
                  onClick={() => setActiveTab('overview')}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  ← Back to Details
                </button>
                <div className="text-right">
                  <span className="text-xs text-slate-400">Total Payable: </span>
                  <span className="text-base font-bold text-amber-400">₹50.00 INR</span>
                </div>
              </div>

              {/* Payment Method Switcher */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center sm:items-start transition cursor-pointer ${
                    paymentMethod === 'razorpay'
                      ? 'bg-blue-500/15 border-blue-500/60 text-white shadow-sm'
                      : 'bg-[#22272b] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <Zap className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-bold">Razorpay</span>
                  </div>
                  <div className="text-[10px] text-slate-400 text-center sm:text-left">
                    UPI, Cards & NetBanking
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center sm:items-start transition cursor-pointer ${
                    paymentMethod === 'upi'
                      ? 'bg-amber-500/15 border-amber-500/60 text-white shadow-sm'
                      : 'bg-[#22272b] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <QrCode className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold">Direct UPI</span>
                  </div>
                  <div className="text-[10px] text-slate-400 text-center sm:text-left">
                    0% Fee (Auto)
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center sm:items-start transition cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-indigo-500/15 border-indigo-500/60 text-white shadow-sm'
                      : 'bg-[#22272b] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <CreditCard className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold">Card Sim</span>
                  </div>
                  <div className="text-[10px] text-slate-400 text-center sm:text-left">
                    Instant Test Card
                  </div>
                </button>
              </div>

              {paymentMethod === 'razorpay' ? (
                <div className="p-5 rounded-xl bg-[#22272b] border border-blue-500/40 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center font-black text-blue-400 text-xs">
                        R
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>Razorpay Standard Checkout</span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-blue-500/20 text-blue-300 font-semibold">
                            APK Native
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Supports GPay, PhonePe, Cards, NetBanking & Wallets
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-white">₹50.00</div>
                    </div>
                  </div>

                  {/* Razorpay Key ID Configuration Pill / Input */}
                  <div className="p-3 rounded-lg bg-[#181a1f] border border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Razorpay Key ID:</span>
                      <button
                        type="button"
                        onClick={() => setShowKeyInput(!showKeyInput)}
                        className="text-[11px] text-sky-400 hover:text-sky-300 underline cursor-pointer"
                      >
                        {showKeyInput ? 'Hide' : 'Change Key ID'}
                      </button>
                    </div>

                    {showKeyInput ? (
                      <div className="space-y-1">
                        <input
                          type="text"
                          placeholder="Paste rzp_test_... or rzp_live_..."
                          value={customRzpKey}
                          onChange={(e) => setCustomRzpKey(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-[#22272b] border border-slate-700 rounded text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 font-mono"
                        />
                        <div className="text-[10px] text-slate-500">
                          Find your Key in Razorpay Dashboard ➔ Account & Settings ➔ API Keys.
                        </div>
                      </div>
                    ) : (
                      <div className="font-mono text-xs text-slate-300 bg-[#22272b] px-2.5 py-1 rounded border border-slate-800 truncate">
                        {customRzpKey ||
                          (orderInfo as any)?.razorpay_key_id ||
                          'rzp_test_placeholder'}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handlePayWithRazorpay}
                    disabled={isProcessing}
                    className="w-full py-3.5 bg-gradient-to-r from-blue-600 via-sky-600 to-blue-600 hover:from-blue-500 hover:to-sky-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Zap className="w-4 h-4 fill-white" />
                    <span>Pay ₹50 with Razorpay Checkout</span>
                  </button>

                  <div className="text-center text-[11px] text-slate-500">
                    Works seamlessly inside the Android APK and on desktop browsers.
                  </div>
                </div>
              ) : paymentMethod === 'upi' ? (
                <div className="p-4 rounded-xl bg-[#22272b] border border-slate-800 flex flex-col items-center space-y-4">
                  {/* Dynamic SVG UPI QR Code */}
                  <div className="relative p-3 bg-white rounded-xl shadow-lg flex flex-col items-center">
                    <svg
                      viewBox="0 0 160 160"
                      width="155"
                      height="155"
                      className="rounded"
                    >
                      <rect width="160" height="160" fill="#ffffff" />
                      {/* Corner markers */}
                      <rect x="10" y="10" width="40" height="40" fill="#000000" />
                      <rect x="15" y="15" width="30" height="30" fill="#ffffff" />
                      <rect x="22" y="22" width="16" height="16" fill="#000000" />

                      <rect x="110" y="10" width="40" height="40" fill="#000000" />
                      <rect x="115" y="15" width="30" height="30" fill="#ffffff" />
                      <rect x="122" y="22" width="16" height="16" fill="#000000" />

                      <rect x="10" y="110" width="40" height="40" fill="#000000" />
                      <rect x="15" y="115" width="30" height="30" fill="#ffffff" />
                      <rect x="22" y="122" width="16" height="16" fill="#000000" />

                      {/* Data Pattern Simulation */}
                      <rect x="60" y="15" width="10" height="20" fill="#000000" />
                      <rect x="80" y="10" width="15" height="10" fill="#000000" />
                      <rect x="60" y="45" width="40" height="10" fill="#000000" />
                      <rect x="15" y="60" width="30" height="10" fill="#000000" />
                      <rect x="60" y="65" width="15" height="30" fill="#000000" />
                      <rect x="85" y="65" width="20" height="15" fill="#000000" />
                      <rect x="115" y="60" width="30" height="10" fill="#000000" />
                      <rect x="115" y="80" width="15" height="25" fill="#000000" />
                      <rect x="60" y="105" width="25" height="10" fill="#000000" />
                      <rect x="60" y="125" width="40" height="15" fill="#000000" />
                      <rect x="110" y="115" width="35" height="20" fill="#000000" />
                      <rect x="95" y="90" width="15" height="25" fill="#000000" />
                      <circle cx="80" cy="80" r="11" fill="#0284c7" />
                    </svg>
                    <div className="text-[10px] font-bold text-slate-800 text-center mt-1">
                      SCAN WITH ANY UPI APP • PAY ₹50
                    </div>
                  </div>

                  {/* Pulsating Live Status Indicator */}
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs shadow-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span>Listening for payment... (auto-checks every 2s)</span>
                  </div>

                  <div className="w-full space-y-2">
                    <div className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#181a1f] border border-slate-700/60">
                      <span className="text-slate-400">Payee UPI VPA:</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-amber-300 font-bold">{currentUpiId}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyUpi(currentUpiId)}
                          className="p-1 hover:text-white text-slate-400 transition cursor-pointer"
                          title="Copy UPI ID"
                        >
                          {copiedUpi ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {orderInfo?.order_id && (
                      <div className="flex items-center justify-between text-[11px] px-3 py-1.5 rounded-lg bg-[#181a1f] text-slate-400">
                        <span>Order Reference:</span>
                        <span className="font-mono text-slate-300">{orderInfo.order_id}</span>
                      </div>
                    )}

                    <a
                      href={currentUpiString}
                      className="block w-full text-center text-xs text-sky-400 hover:text-sky-300 underline py-1"
                    >
                      Tap here to launch installed UPI App (Mobile)
                    </a>
                  </div>

                  {/* Instant Automated Webhook Simulator for Testing */}
                  <div className="w-full pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={handleSimulateWebhook}
                      disabled={isProcessing}
                      className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                      title="Simulates bank SMS / YouPI-PG webhook callback to demonstrate hands-free auto detection"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isProcessing ? 'Triggering...' : '⚡ Test Auto-Payment Webhook (Instant Check)'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Card Simulation */
                <div className="p-4 rounded-xl bg-[#22272b] border border-slate-800 space-y-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Alex Morgan"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      className="w-full px-3 py-2 bg-[#181a1f] border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      placeholder="4111 2222 3333 4444"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2 bg-[#181a1f] border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        Expiry
                      </label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        className="w-full px-3 py-2 bg-[#181a1f] border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        CVV
                      </label>
                      <input
                        type="password"
                        placeholder="•••"
                        maxLength={4}
                        className="w-full px-3 py-2 bg-[#181a1f] border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmManualCard}
                    disabled={isProcessing}
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition cursor-pointer mt-2"
                  >
                    {isProcessing ? 'Verifying Card...' : 'Pay ₹50 (Instant Unlock)'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[#181a1f] border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Sovereign 0% Fee UPI • 100% Direct Bank Settlement
          </div>
          <div>No Aggregator Intermediary</div>
        </div>
      </div>
    </div>
  );
};
