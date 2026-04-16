import React, { useState, useEffect } from 'react';
import { useAuth } from './auth/AuthContext';
import { Button } from '@/components/ui/button';
import { AlertCircle, Mail, RefreshCw, Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';

export function VerificationBanner() {
  const { user, resendVerification, checkVerificationStatus } = useAuth();
  const [isChecking, setIsChecking] = useState(false);
  const [isResending, setIsResending] = useState(false);

  // Only show for email users who are not verified
  const isEmailUser = auth.currentUser?.providerData.some(p => p.providerId === 'password');
  
  if (!user || user.emailVerified || !isEmailUser) return null;

  const handleCheckStatus = async () => {
    setIsChecking(true);
    await checkVerificationStatus();
    setIsChecking(false);
  };

  const handleResend = async () => {
    setIsResending(true);
    await resendVerification();
    setIsResending(false);
  };

  return (
    <div className="bg-amber-50 border-b border-amber-100 px-6 py-3 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-amber-800">
          <div className="bg-amber-100 p-2 rounded-full shrink-0">
            <AlertCircle size={18} />
          </div>
          <div>
            <p className="text-sm font-bold">Email Verification Required</p>
            <p className="text-xs opacity-80">Please verify your email to access all features. Check your inbox for the link.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleCheckStatus}
            disabled={isChecking}
            className="flex-1 sm:flex-none bg-white border-amber-200 text-amber-800 hover:bg-amber-100 h-9 font-bold text-xs"
          >
            {isChecking ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <RefreshCw className="mr-2 h-3 w-3" />}
            I've Verified
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleResend}
            disabled={isResending}
            className="flex-1 sm:flex-none bg-white border-amber-200 text-amber-800 hover:bg-amber-100 h-9 font-bold text-xs"
          >
            {isResending ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <Mail className="mr-2 h-3 w-3" />}
            Resend Link
          </Button>
        </div>
      </div>
    </div>
  );
}
