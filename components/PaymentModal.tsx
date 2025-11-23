import React, { useState, useRef } from 'react';
import Modal from './Modal';
import { useUser } from '../hooks/useUser';
import Button from './common/Button';
import { Copy, Check, UploadCloud, CheckCircle, Hourglass } from 'lucide-react';
import Spinner from './common/Spinner';

const PaymentModal: React.FC = () => {
    const { modal, setModal, selectedCoinPack } = useUser();
    const [utr, setUtr] = useState('');
    const [screenshot, setScreenshot] = useState<File | null>(null);
    const [isCopied, setIsCopied] = useState(false);
    const [status, setStatus] = useState<'form' | 'submitting' | 'submitted'>('form');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const upiId = 'your-upi-id@okhdfcbank'; // Placeholder

    const handleCopy = () => {
        navigator.clipboard.writeText(upiId);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setScreenshot(e.target.files[0]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!utr || !screenshot) {
            alert('Please fill all fields and upload a screenshot.');
            return;
        }
        setStatus('submitting');
        // Simulate API call
        setTimeout(() => {
            setStatus('submitted');
        }, 2000);
    };

    const handleClose = () => {
        setModal(null);
        // Reset state after a short delay to allow for closing animation
        setTimeout(() => {
            setStatus('form');
            setUtr('');
            setScreenshot(null);
        }, 300);
    };

    if (!selectedCoinPack) return null;

    const renderContent = () => {
        switch (status) {
            case 'submitting':
                return (
                    <div className="flex flex-col items-center justify-center h-48">
                        <Spinner />
                        <p className="mt-4 text-gray-600">Submitting details...</p>
                    </div>
                );
            case 'submitted':
                return (
                    <div className="text-center space-y-4 py-8">
                        <CheckCircle size={56} className="mx-auto text-green-500" />
                        <h3 className="text-xl font-bold">Submission Received!</h3>
                        <p className="text-gray-600">
                            We have received your payment details. Your coins will be credited to your account after verification, which usually takes a few hours.
                        </p>
                        <Button onClick={handleClose} className="w-full">
                            Close
                        </Button>
                    </div>
                );
            case 'form':
            default:
                return (
                    <div className="space-y-4">
                        <p className="text-center text-gray-600">
                            Scan the QR code or use the UPI ID to complete your payment of <span className="font-bold">₹{selectedCoinPack.price}</span> for <span className="font-bold">{selectedCoinPack.coins} coins</span>.
                        </p>
                        <div className="flex justify-center">
                            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=${upiId}&pn=InstaCaption%20Genie&am=${selectedCoinPack.price}&cu=INR`} alt="QR Code" className="rounded-lg border-4 border-white shadow-md" />
                        </div>
                        <div className="p-3 bg-pink-50 rounded-lg">
                            <label className="text-xs text-gray-500">UPI ID</label>
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-pink-600">{upiId}</span>
                                <button onClick={handleCopy} className="p-2 text-pink-500 hover:bg-pink-100 rounded-full transition">
                                    {isCopied ? <Check size={18} /> : <Copy size={18} />}
                                </button>
                            </div>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4 pt-4 border-t border-pink-100">
                            <div>
                                <label htmlFor="utr" className="block text-sm font-medium text-gray-700 mb-1">UTR / Transaction ID</label>
                                <input
                                    type="text"
                                    id="utr"
                                    value={utr}
                                    onChange={(e) => setUtr(e.target.value)}
                                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-pink-400 focus:border-pink-400"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Screenshot</label>
                                <div 
                                    className="w-full p-4 border-2 border-dashed border-pink-300 rounded-lg flex flex-col justify-center items-center text-pink-500 cursor-pointer hover:bg-pink-50"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <UploadCloud size={32} />
                                    <span className="mt-2 text-sm text-center">
                                        {screenshot ? screenshot.name : 'Click to upload screenshot'}
                                    </span>
                                </div>
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" required />
                            </div>
                            <Button type="submit" className="w-full">
                                <Hourglass size={18} /> Submit for Verification
                            </Button>
                        </form>
                    </div>
                );
        }
    };

    return (
        <Modal
            isOpen={modal === 'payment'}
            onClose={handleClose}
            title="Complete Your Purchase"
        >
            {renderContent()}
        </Modal>
    );
};

export default PaymentModal;